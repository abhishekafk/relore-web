import type { SVGProps } from 'react';

export type CategoryIconKey =
  | 'inbox'
  | 'hair_grooming'
  | 'skincare'
  | 'fashion_style'
  | 'fitness_gym'
  | 'food_recipes'
  | 'health_supplements'
  | 'movies_shows'
  | 'music'
  | 'entertainment'
  | 'places_travel'
  | 'tech_ai'
  | 'design_creative'
  | 'money_business'
  | 'learning_productivity'
  | 'other';

interface CategoryIconProps extends SVGProps<SVGSVGElement> {
  name: CategoryIconKey | string;
  className?: string;
  size?: number;
}

export function CategoryIcon({ name, className = '', size = 20, ...props }: CategoryIconProps) {
  const commonProps = {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    ...props,
  };

  switch (name) {
    case 'inbox':
      return (
        <svg {...commonProps}>
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
          <path d="M12 17v-4m-3 2l3-3 3 3" />
        </svg>
      );
    case 'hair_grooming':
      return (
        <svg {...commonProps}>
          <path d="M4 6h16M4 10h16M4 14h16" />
          <path d="M4 6v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6" />
          <line x1="8" y1="6" x2="8" y2="12" />
          <line x1="12" y1="6" x2="12" y2="12" />
          <line x1="16" y1="6" x2="16" y2="12" />
          <path d="M7 19l4-3 4 3" />
        </svg>
      );
    case 'skincare':
      return (
        <svg {...commonProps}>
          <path d="M9 3h6v4H9z" />
          <path d="M8 7h8a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9a2 2 0 0 1 2-2z" />
          <circle cx="12" cy="14" r="2.5" />
          <path d="M12 11.5v-1" />
        </svg>
      );
    case 'fashion_style':
      return (
        <svg {...commonProps}>
          <path d="M12 4a2 2 0 0 0-2 2c0 1 1 1.5 2 2.5" />
          <path d="M12 8.5L4 14h16L12 8.5z" />
          <path d="M6 14v6h12v-6" />
          <line x1="10" y1="17" x2="14" y2="17" />
        </svg>
      );
    case 'fitness_gym':
      return (
        <svg {...commonProps}>
          <line x1="6" y1="12" x2="18" y2="12" />
          <rect x="4" y="8" width="2" height="8" rx="1" />
          <rect x="2" y="9.5" width="2" height="5" rx="0.5" />
          <rect x="18" y="8" width="2" height="8" rx="1" />
          <rect x="20" y="9.5" width="2" height="5" rx="0.5" />
        </svg>
      );
    case 'food_recipes':
      return (
        <svg {...commonProps}>
          <path d="M3 11h18c0 4.97-4.03 9-9 9s-9-4.03-9-9z" />
          <line x1="3" y1="11" x2="21" y2="11" />
          <path d="M8 7c1-2 3-3 4-3s3 1 4 3" />
          <line x1="12" y1="4" x2="12" y2="2" />
        </svg>
      );
    case 'health_supplements':
      return (
        <svg {...commonProps}>
          <path d="M4.5 13.5l9-9a4.24 4.24 0 0 1 6 6l-9 9a4.24 4.24 0 0 1-6-6z" />
          <line x1="9" y1="9" x2="15" y2="15" />
          <line x1="15" y1="6" x2="18" y2="9" />
        </svg>
      );
    case 'movies_shows':
      return (
        <svg {...commonProps}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M3 7l2.5-4h13L21 7" />
          <line x1="7.5" y1="3" x2="9" y2="7" />
          <line x1="12.5" y1="3" x2="14" y2="7" />
          <line x1="17.5" y1="3" x2="19" y2="7" />
          <polygon points="10,11 15,13.5 10,16" fill="currentColor" />
        </svg>
      );
    case 'music':
      return (
        <svg {...commonProps}>
          <circle cx="8" cy="17" r="3" />
          <circle cx="18" cy="15" r="3" />
          <path d="M11 17V6l10-2v11" />
          <line x1="11" y1="10" x2="21" y2="8" />
        </svg>
      );
    case 'entertainment':
      return (
        <svg {...commonProps}>
          <path d="M6 9h12l-2 12H8L6 9z" />
          <path d="M5 9c0-1.5 1-2.5 2-2.5 1.5 0 2 1.5 2 1.5s.5-2 2-2 2 1 2 2c0-1 1-2 2-2 1.5 0 2 1.5 2 3" />
          <circle cx="10" cy="5" r="1.5" />
          <circle cx="14" cy="4.5" r="1.5" />
          <line x1="10" y1="13" x2="10" y2="17" />
          <line x1="14" y1="13" x2="14" y2="17" />
        </svg>
      );
    case 'places_travel':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="10" r="3" />
          <path d="M12 2a8 8 0 0 0-8 8c0 5.25 7 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
        </svg>
      );
    case 'tech_ai':
      return (
        <svg {...commonProps}>
          <rect x="5" y="5" width="14" height="14" rx="2" />
          <path d="M12 9v6M9 12h6" />
          <line x1="9" y1="2" x2="9" y2="5" />
          <line x1="15" y1="2" x2="15" y2="5" />
          <line x1="9" y1="19" x2="9" y2="22" />
          <line x1="15" y1="19" x2="15" y2="22" />
          <line x1="2" y1="9" x2="5" y2="9" />
          <line x1="2" y1="15" x2="5" y2="15" />
          <line x1="19" y1="9" x2="22" y2="9" />
          <line x1="19" y1="15" x2="22" y2="15" />
        </svg>
      );
    case 'design_creative':
      return (
        <svg {...commonProps}>
          <path d="M12 2C6.5 2 2 6.5 2 12c0 3.5 2 6.5 5 7.5.5.1.7-.2.7-.5v-1.5c0-1.5 1-2.5 2.5-2.5h1.5c3.5 0 6.5-3 6.5-6.5C18.2 5.5 15.5 2 12 2z" />
          <circle cx="7.5" cy="8.5" r="1.5" fill="currentColor" />
          <circle cx="11.5" cy="6.5" r="1.5" fill="currentColor" />
          <circle cx="15.5" cy="9.5" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'money_business':
      return (
        <svg {...commonProps}>
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="3" />
          <line x1="6" y1="12" x2="6.01" y2="12" />
          <line x1="18" y1="12" x2="18.01" y2="12" />
        </svg>
      );
    case 'learning_productivity':
      return (
        <svg {...commonProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          <line x1="9" y1="7" x2="15" y2="7" />
          <line x1="9" y1="11" x2="13" y2="11" />
        </svg>
      );
    case 'other':
    default:
      return (
        <svg {...commonProps}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
  }
}
