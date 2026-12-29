import type { HTMLAttributes, ReactNode } from 'react'
import { Roll } from '../motion/Roll'
import './Button.css'

type ButtonProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger'
  size?: 'medium' | 'large'
  icon?: ReactNode
  trailingIcon?: ReactNode
  children: string
}

/** A push button. Its label crossfades when it changes and the button eases to its new width.
 * Put data-target on it to aim the cursor. */
export function Button({ variant = 'secondary', size = 'medium', icon, trailingIcon, children, className, ...rest }: ButtonProps) {
  return (
    <span
      data-cursor="pointer"
      {...rest}
      className={`ss-button${className ? ` ${className}` : ''}`}
      data-variant={variant}
      data-size={size}
      data-leading={icon ? '' : undefined}
      data-trailing={trailingIcon ? '' : undefined}
    >
      {icon && <span className="ss-button__icon">{icon}</span>}
      <span className="ss-button__label"><Roll variant="fade">{children}</Roll></span>
      {trailingIcon && <span className="ss-button__icon">{trailingIcon}</span>}
    </span>
  )
}
