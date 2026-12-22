import { Link } from 'react-router-dom';

export function PublicButton({
  children,
  to,
  href,
  variant = 'primary',
  icon: Icon,
  iconPosition = 'right',
  className = '',
  ...props
}) {
  const classes = `ace-pub-btn ace-pub-btn--${variant} ${className}`.trim();

  const content = (
    <>
      {Icon && iconPosition === 'left' && (
        <Icon className="ace-pub-btn__lead-icon" aria-hidden="true" />
      )}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && (
        <span className="ace-pub-btn__icon" aria-hidden="true">
          <Icon />
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  );
}

export default PublicButton;
