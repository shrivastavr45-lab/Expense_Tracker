import Spinner from './Spinner';
export default function Button({ children, loading, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary:   'btn-primary',
    secondary: 'btn-secondary',
    danger:    'btn-danger',
    ghost:     'text-gray-600 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors font-medium',
  };
  return (
    <button
      className={`${variants[variant]} inline-flex items-center gap-2 ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
