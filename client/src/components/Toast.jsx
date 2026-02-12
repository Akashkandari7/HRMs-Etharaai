function Toast({ message, type = 'success' }) {
    return (
        <div className={`glass-toast flex items-center gap-3 px-4 py-3 text-white animate-slide-up ${type === 'success' ? 'glass-toast-success' : 'glass-toast-error'
            }`}>
            <span className="material-symbols-outlined text-lg">
                {type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span className="text-sm font-medium">{message}</span>
        </div>
    );
}

export default Toast;
