import { colors, spacing, borderRadius, shadows, transitions } from './designTokens';

export const buttonStyles = {
  base: `
    font-weight: 500
    border-radius: ${borderRadius.md}
    transition: ${transitions.base}
    cursor: pointer
    display: inline-flex
    align-items: center
    justify-content: center
    gap: ${spacing[2]}
    font-size: 14px
    font-family: inherit
    border: none
    outline: none
    disabled:opacity-50
    disabled:cursor-not-allowed
  `,
  primary: `
    bg-[${colors.primary}]
    text-white
    hover:bg-[${colors.primaryHover}]
    active:bg-[${colors.primaryDark}]
    shadow-md
    hover:shadow-lg
  `,
  secondary: `
    bg-[${colors.secondaryLight}]
    text-[${colors.textPrimary}]
    hover:bg-[${colors.secondaryLighter}]
    shadow-sm
  `,
  outline: `
    border-2
    border-[${colors.border}]
    text-[${colors.textPrimary}]
    hover:bg-[${colors.backgroundSecondary}]
  `,
  ghost: `
    text-[${colors.primary}]
    hover:bg-[${colors.primaryLight}]
  `,
  danger: `
    bg-[${colors.danger}]
    text-white
    hover:bg-[${colors.dangerDark}]
    shadow-md
  `,
  success: `
    bg-[${colors.success}]
    text-white
    hover:bg-[${colors.successDark}]
    shadow-md
  `,
  sizes: {
    sm: `px-${spacing[3]} py-${spacing[2]}`,
    md: `px-${spacing[4]} py-${spacing[3]}`,
    lg: `px-${spacing[6]} py-${spacing[4]}`,
  },
};

export const cardStyles = {
  base: `
    bg-[${colors.surface}]
    border-[1px]
    border-[${colors.border}]
    rounded-[${borderRadius.lg}]
    shadow-sm
    transition: ${transitions.base}
    overflow: hidden
  `,
  hover: `
    hover:shadow-md
    hover:border-[${colors.borderDark}]
  `,
  interactive: `
    cursor-pointer
    hover:shadow-lg
    hover:translate-y-[-2px]
  `,
  padding: `p-${spacing[4]}`,
};

export const inputStyles = {
  base: `
    w-full
    px-${spacing[3]}
    py-${spacing[3]}
    border-[1px]
    border-[${colors.border}]
    rounded-[${borderRadius.md}]
    font-size: 14px
    font-family: inherit
    transition: ${transitions.base}
    bg-[${colors.surface}]
    text-[${colors.textPrimary}]
    placeholder:text-[${colors.textMuted}]
  `,
  focus: `
    focus:outline-none
    focus:ring-2
    focus:ring-[${colors.primary}]
    focus:ring-offset-2
    focus:border-transparent
  `,
  error: `
    border-[${colors.danger}]
    focus:ring-[${colors.danger}]
  `,
  success: `
    border-[${colors.success}]
    focus:ring-[${colors.success}]
  `,
};

export const containerStyles = {
  maxWidth: 'max-w-7xl',
  centered: 'mx-auto',
  padding: `px-${spacing[4]} md:px-${spacing[8]}`,
  section: `py-${spacing[12]} md:py-${spacing[16]}`,
};

export const gridStyles = {
  desktop: 'grid-cols-12',
  tablet: 'md:grid-cols-8',
  mobile: 'sm:grid-cols-4',
  gap: `gap-${spacing[4]}`,
};

export const textStyles = {
  pageTitle: `
    text-4xl
    font-bold
    text-[${colors.textPrimary}]
    line-height: 1.2
  `,
  sectionTitle: `
    text-2xl
    font-bold
    text-[${colors.textPrimary}]
    line-height: 1.3
  `,
  cardTitle: `
    text-lg
    font-semibold
    text-[${colors.textPrimary}]
  `,
  body: `
    text-base
    font-normal
    text-[${colors.textSecondary}]
    line-height: 1.5
  `,
  caption: `
    text-sm
    font-normal
    text-[${colors.textMuted}]
  `,
};

export const darkModeStyles = {
  surface: `dark:bg-[${colors.darkSurface}]`,
  border: `dark:border-[${colors.darkBorder}]`,
  text: `dark:text-[${colors.darkText}]`,
  textSecondary: `dark:text-[${colors.darkTextSecondary}]`,
};
