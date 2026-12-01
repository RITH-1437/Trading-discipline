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
  
  // Calculate percentages
  const depositPercent = total > 0 ? (deposits / total) * 100 : 0;
  const withdrawalPercent = total > 0 ? (withdrawals / total) * 100 : 0;
  const lossPercent = total > 0 ? (Math.abs(loss) / total) * 100 : 0;
  
  // Calculate angles for pie segments
  const depositAngle = (depositPercent / 100) * 360;
  const withdrawalAngle = (withdrawalPercent / 100) * 360;
  const lossAngle = (lossPercent / 100) * 360;
  
  console.log('Chart Data:', { deposits, withdrawals, loss: Math.abs(loss), total });
  console.log('Percentages:', { depositPercent, withdrawalPercent, lossPercent });
  console.log('Angles:', { depositAngle, withdrawalAngle, lossAngle });
  
  // Use center of viewBox (120, 120 for 240x240 viewBox)
  const centerX = 120;
  const centerY = 120;
  const radius = 80;
  
  // Helper function to calculate pie segment path
  const createPieSlice = (startAngle: number, endAngle: number, r: number = radius) => {
    const start = polarToCartesian(centerX, centerY, r, endAngle);
    const end = polarToCartesian(centerX, centerY, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return `M ${centerX} ${centerY} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
  };
  
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };
  
  return (
    <div className="flex flex-col items-center">
      <div className="h-40 w-40">
        <svg
          className="h-full w-full"
          viewBox="0 0 240 240"
          role="img"
          aria-label={`Financial breakdown: Deposits ${depositPercent.toFixed(0)}%, Withdrawals ${withdrawalPercent.toFixed(0)}%, Loss ${loss < 0 ? lossPercent.toFixed(0) : 0}%`}
        >
          <defs>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.2"/>
            </filter>
          </defs>

          <circle cx={centerX} cy={centerY} r={radius} fill="#1e2739" opacity="0.45" />
          
          {/* Pie segments */}
          {deposits > 0 && (
            <path
              d={createPieSlice(0, depositAngle)}
              fill="#4ade80"
              stroke="#1e293b"
              strokeWidth="1"
              filter="url(#shadow)"
              className="transition-all duration-500"
            />
          )}
          
          {withdrawals > 0 && (
            <path
              d={createPieSlice(depositAngle, depositAngle + withdrawalAngle)}
              fill="#fbbf24"
              stroke="#1e293b"
              strokeWidth="1"
              filter="url(#shadow)"
              className="transition-all duration-500"
            />
          )}
          
          {loss < 0 && (
            <path
              d={createPieSlice(depositAngle + withdrawalAngle, 360)}
              fill="#ef4444"
              stroke="#1e293b"
              strokeWidth="1"
              filter="url(#shadow)"
              className="transition-all duration-500"
            />
          )}
        </svg>
      </div>
      
      {/* Legend */}
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-green-400" aria-hidden="true"></div>
          <span className="font-medium text-gray-300">Deposits</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" aria-hidden="true"></div>
          <span className="font-medium text-gray-300">Withdrawals</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-400" aria-hidden="true"></div>
          <span className="font-medium text-gray-300">Loss</span>
        </div>
      </div>
    </div>
  );
};
