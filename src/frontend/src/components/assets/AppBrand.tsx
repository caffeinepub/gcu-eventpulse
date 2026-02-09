interface AppBrandProps {
  size?: 'sm' | 'md' | 'lg';
}

export default function AppBrand({ size = 'md' }: AppBrandProps) {
  const dimensions = {
    sm: { img: 'h-8 w-8', text: 'text-base' },
    md: { img: 'h-12 w-12', text: 'text-xl' },
    lg: { img: 'h-16 w-16', text: 'text-2xl' },
  };

  const { img, text } = dimensions[size];

  return (
    <div className="flex items-center gap-3">
      <img
        src="/assets/generated/gcu-eventpulse-logo.dim_512x512.png"
        alt="GCU EventPulse"
        className={img}
      />
      <div className="flex flex-col">
        <span className={`${text} font-bold leading-tight`}>GCU EventPulse</span>
        <span className="text-xs text-muted-foreground">Garden City University</span>
      </div>
    </div>
  );
}
