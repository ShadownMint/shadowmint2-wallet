
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  parseEip681ToPayParams,
  parseShadowMintParams,
} from '../../lib/paylinks';
// types are included in the package
import {
  Html5QrcodeScanner,
  Html5QrcodeScanType,
  Html5QrcodeSupportedFormats,
} from 'html5-qrcode';

export default function ScanQR() {
  const nav = useNavigate();
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Setup scanner
    const scanner = new Html5QrcodeScanner(
      'sm-qr-container',
      {
        fps: 10,
        qrbox: { width: 260, height: 260 },
        supportedScanTypes: [
          Html5QrcodeScanType.SCAN_TYPE_CAMERA,
          Html5QrcodeScanType.SCAN_TYPE_FILE,
        ],
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      },
      false // verbose
    );
    scannerRef.current = scanner;

    const onSuccess = async (decodedText: string) => {
      try {
        // 1) Our ShadowMint web link (absolute or relative): .../pay?token=...&to=...&amount=...
        if (decodedText.startsWith('http')) {
          const u = new URL(decodedText);
          if (u.pathname.endsWith('/pay')) {
            await scanner.clear();
            nav(`/pay?${u.searchParams.toString()}`, { replace: true });
            return;
          }
        }
        // 2) Custom scheme "shadowmint://pay?..."
        if (decodedText.startsWith('shadowmint://pay')) {
          const u = new URL(decodedText);
          await scanner.clear();
          nav(`/pay?${u.searchParams.toString()}`, { replace: true });
          return;
        }
        // 3) EIP-681 "ethereum:<contract>/transfer?address=...&uint256=...&chain_id=84532"
        if (decodedText.startsWith('ethereum:')) {
          const { to, amount } = parseEip681ToPayParams(decodedText, 6);
          await scanner.clear();
          nav(`/pay?token=USDC&to=${to}&amount=${amount}&chain=base-sepolia`, { replace: true });
          return;
        }

        // If we get here, try to parse as a raw query (defensive)
        if (decodedText.includes('token=') && decodedText.includes('to=') && decodedText.includes('amount=')) {
          const qs = decodedText.split('?')[1] || decodedText;
          await scanner.clear();
          nav(`/pay?${qs}`, { replace: true });
          return;
        }

        // Unknown payload — show a small inline hint by throwing (scanner keeps running)
        throw new Error('Unsupported QR format');
      } catch (err) {
        // Keep scanning; you can surface a toast if you want
        console.debug('Scan error:', err);
      }
    };

    const onError = (_msg: string) => {
      // No-op: this fires constantly for non-QR frames; don't spam logs
    };

    scanner.render(onSuccess, onError);

    return () => {
      scanner.clear().catch(() => {});
      scannerRef.current = null;
    };
  }, [nav]);

  return (
    <div className="container">
      <h1>Scan to Pay</h1>
      <div className="sm-card">
        <p>Point your camera at a ShadowMint <code>/pay</code> QR or an EIP‑681 USDC transfer QR.</p>
        <div id="sm-qr-container" style={{ width: 320, maxWidth: '100%', margin: '12px auto' }} />
        <div className="sm-hint">
          If the camera is blocked in this tab, click <b>Open in New Tab</b> on the preview first, or use the
          <b> Upload </b> option below the scanner to scan from an image.
        </div>
      </div>
    </div>
  );
}
