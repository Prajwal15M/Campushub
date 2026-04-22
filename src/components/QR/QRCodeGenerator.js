import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

const QRCodeGenerator = ({ value, size = 200, title = "Check-in QR" }) => {
  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-2xl shadow-xl">
      <h3 className="text-lg font-bold text-gray-800">{title}</h3>
      <div className="p-4 bg-white rounded-xl border-4 border-brand-500/20">
        <QRCodeSVG 
          value={value} 
          size={size}
          level="H"
          includeMargin={true}
          imageSettings={{
            src: "/favicon.ico",
            x: undefined,
            y: undefined,
            height: 24,
            width: 24,
            excavate: true,
          }}
        />
      </div>
      <p className="text-sm text-gray-500 text-center max-w-[200px]">
        Scan this QR code with the Coordinator app to check-in.
      </p>
    </div>
  );
};

export default QRCodeGenerator;
