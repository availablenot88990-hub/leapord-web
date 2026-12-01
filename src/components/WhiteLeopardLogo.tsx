import React from 'react';

interface WhiteLeopardLogoProps {
  className?: string;
}

export const WHITE_LEOPARD_LOGO_SRC = '/assets/aistudio/image_c344e9e0.png';

export const WhiteLeopardLogo: React.FC<WhiteLeopardLogoProps> = ({
  className = 'h-9 w-auto',
}) => {
  return (
    <img
      src={WHITE_LEOPARD_LOGO_SRC}
      alt="White Leopard Logo"
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${className}`}
    />
  );
};
