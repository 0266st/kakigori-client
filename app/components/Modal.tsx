export default function Modal(
{
  open,
  onClose,
  children,
}: {
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
}
){
    if (!open) return null;
    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
            }}
        >
            <div
                style={{
                    background: 'white',
                    padding: '2rem',
                    borderRadius: '8px',
                    minWidth: '300px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                    textAlign: 'center',
                }}
            >
                {children}
            </div>
        </div>
    );
}