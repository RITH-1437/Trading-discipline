import React from 'react';

interface FinancialDonutChartProps {
  deposits: number;
  withdrawals: number;
  loss: number;
}

export const FinancialDonutChart: React.FC<FinancialDonutChartProps> = ({
  deposits,
  withdrawals,
  loss
}) => {
  const total = deposits + withdrawals + Math.abs(loss);
  const hasData = total > 0;

  const depositPercent = hasData ? (deposits / total) * 100 : 0;
  const withdrawalPercent = hasData ? (withdrawals / total) * 100 : 0;
  const lossPercent = hasData ? (Math.abs(loss) / total) * 100 : 0;

  const depositAngle = (depositPercent / 100) * 360;
  const withdrawalAngle = (withdrawalPercent / 100) * 360;

  const centerX = 120;
  const centerY = 120;
  const radius = 80;

  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians)
    };
  };

  const createPieSlice = (startAngle: number, endAngle: number, r: number = radius) => {
    const start = polarToCartesian(centerX, centerY, r, endAngle);
    const end = polarToCartesian(centerX, centerY, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${centerX} ${centerY} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-40">
        <svg
          className="h-full w-full"
          viewBox="0 0 240 240"
          role="img"
          aria-label={hasData ? `Financial breakdown: Deposits ${depositPercent.toFixed(0)}%, Withdrawals ${withdrawalPercent.toFixed(0)}%, Loss ${loss < 0 ? lossPercent.toFixed(0) : 0}%` : 'No financial data yet'}
        >
          <circle cx={centerX} cy={centerY} r={radius} fill="#1e2739" opacity="0.45" />

          {hasData && deposits > 0 && (
            <path d={createPieSlice(0, depositAngle)} fill="#4ade80" stroke="#1e293b" strokeWidth="1" />
          )}
          {hasData && withdrawals > 0 && (
            <path d={createPieSlice(depositAngle, depositAngle + withdrawalAngle)} fill="#fbbf24" stroke="#1e293b" strokeWidth="1" />
          )}
          {hasData && loss < 0 && (
            <path d={createPieSlice(depositAngle + withdrawalAngle, 360)} fill="#ef4444" stroke="#1e293b" strokeWidth="1" />
          )}

          {/* inner cutout for donut */}
          <circle cx={centerX} cy={centerY} r="46" fill="#151b2e" stroke="#1e2739" strokeWidth="1" />
          <text x={centerX} y={centerY - 4} textAnchor="middle" fill="#9ca3af" fontSize="9" fontFamily="system-ui, sans-serif">
            {hasData ? 'NET' : 'NO DATA'}
          </text>
          <text x={centerX} y={centerY + 14} textAnchor="middle" fill="#e5e7eb" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">
            {hasData ? `${(deposits - withdrawals + loss).toFixed(0)}$` : '0$'}
          </text>
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-green-400" aria-hidden="true"></div>
          <span className="text-gray-300">Deposits</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" aria-hidden="true"></div>
          <span className="text-gray-300">Withdrawals</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-400" aria-hidden="true"></div>
          <span className="text-gray-300">Loss</span>
        </div>
      </div>
    </div>
  );
};
