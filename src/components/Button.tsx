import { Fragment, Rectangle, Text, useRef } from 'phaser-jsx';

import { GAME, THEME } from '../constants';

type ButtonVariant = 'primary' | 'secondary';

const VARIANTS: Record<
  ButtonVariant,
  { fill: number; hoverFill: number; stroke: number; strokeAlpha: number }
> = {
  primary: {
    fill: THEME.OCEAN.CORAL,
    hoverFill: THEME.OCEAN.CORAL_HOVER,
    stroke: THEME.OCEAN.SAND,
    strokeAlpha: 0.8,
  },
  secondary: {
    fill: THEME.OVERLAY.SECONDARY,
    hoverFill: THEME.OVERLAY.SECONDARY_HOVER,
    stroke: THEME.OVERLAY.SECONDARY_BORDER,
    strokeAlpha: 1,
  },
};

const TEXT_STYLE = {
  fontFamily: GAME.FONT_FAMILY,
  fontSize: 24,
  fontStyle: 'bold',
  color: THEME.TEXT.ON_ACCENT,
  resolution: GAME.RENDER_SCALE,
  padding: { bottom: 4 },
};

interface ButtonProps {
  x: number;
  y: number;
  width: number;
  height: number;
  children: string;
  variant: ButtonVariant;
  onClick: () => void;
  onHover?: () => void;
  onOut?: () => void;
  style?: Phaser.Types.GameObjects.Text.TextStyle;
  depth?: number;
}

export function Button({
  x,
  y,
  width,
  height,
  children,
  variant,
  onClick,
  onHover,
  onOut,
  style,
  depth,
}: ButtonProps) {
  const buttonRef = useRef<Phaser.GameObjects.Rectangle>(null);

  const { fill, hoverFill, stroke, strokeAlpha } = VARIANTS[variant];

  const sharedProps = {
    x,
    y,
    originX: 0.5,
    originY: 0.5,
    depth,
  };

  return (
    <Fragment>
      <Rectangle
        {...sharedProps}
        width={width}
        height={height}
        fillColor={fill}
        fillAlpha={1}
        input={{ useHandCursor: true }}
        ref={(rectangle) => {
          buttonRef.current = rectangle;
          rectangle.setStrokeStyle(2, stroke, strokeAlpha);
        }}
        onPointerOver={() => {
          buttonRef.current?.setFillStyle(hoverFill);
          onHover?.();
        }}
        onPointerOut={() => {
          buttonRef.current?.setFillStyle(fill);
          onOut?.();
        }}
        onPointerUp={onClick}
      />

      <Text
        {...sharedProps}
        text={children}
        style={{ ...TEXT_STYLE, ...style }}
      />
    </Fragment>
  );
}
