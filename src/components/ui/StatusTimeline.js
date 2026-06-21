'use client';

export default function StatusTimeline({ timeline }) {
  return (
    <div className="space-y-0">
      {timeline.map((step, index) => {
        const isLast = index === timeline.length - 1;
        const isCompleted = step.completed;
        const isActive = step.active;

        return (
          <div
            key={index}
            className={`flex gap-4 ${!isLast ? 'pb-6' : ''} ${
              !isLast ? 'timeline-connector' : ''
            } ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
          >
            {/* Icon */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                isActive
                  ? 'bg-primary text-white'
                  : isCompleted
                  ? 'bg-primary text-white'
                  : 'bg-surface-container-high text-secondary'
              }`}
            >
              {isCompleted && !isActive ? (
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
              ) : isActive ? (
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  bolt
                </span>
              ) : (
                <span className="w-2 h-2 rounded-full bg-current"></span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <div>
                  <p
                    className={`font-semibold text-[16px] ${
                      isActive ? 'text-primary' : isCompleted ? 'text-on-surface' : 'text-secondary'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {step.status}
                  </p>
                  <p className="text-[14px] text-secondary">{step.message}</p>
                </div>

                {step.time && (
                  <span
                    className={`text-[12px] font-semibold ${
                      isActive ? 'text-primary' : 'text-secondary'
                    }`}
                    style={{ fontFamily: 'var(--font-label)' }}
                  >
                    {step.time}
                  </span>
                )}

                {isActive && (
                  <span
                    className="text-[10px] font-bold text-primary uppercase tracking-wide"
                    style={{ fontFamily: 'var(--font-label)' }}
                  >
                    Live Tracking
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
