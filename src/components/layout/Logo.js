export default function Logo({
  size = 41,
  className = '',
}) {
  return (
    <img 
      src="/logo.png" 
      alt="Realto Logo" 
      className={`inline-block ${className}`}
      style={{ height: size, width: 'auto' }} 
    />
  );
}
