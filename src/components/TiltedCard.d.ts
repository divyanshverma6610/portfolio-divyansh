import type { ComponentType, ReactNode } from 'react';

// The React Bits registry distributes this variant as JSX.
type Length = string | number;
declare const TiltedCard: ComponentType<{
  imageSrc: string;
  altText: string;
  captionText?: string;
  containerHeight?: Length;
  containerWidth?: Length;
  imageHeight?: Length;
  imageWidth?: Length;
  radius?: Length;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  glare?: number;
  shadow?: number;
  showTooltip?: boolean;
  flipOnClick?: boolean;
  gyroscope?: boolean;
  intro?: boolean;
  children?: ReactNode;
}>;
export default TiltedCard;
export const TiltedCardLayer: ComponentType<{ depth?: number; children?: ReactNode }>;
