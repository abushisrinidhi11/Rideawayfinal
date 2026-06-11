const Container = ({
  children,
  className = '',
  maxWidth = 'max-w-7xl',
  padding = 'px-4 md:px-8',
  ...props
}) => {
  return (
    <div className={`${maxWidth} mx-auto ${padding} ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Container;
