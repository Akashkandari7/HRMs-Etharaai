function Modal({ title, onClose, children }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 glass-modal-overlay animate-fade-in">
            <div className="relative w-full max-w-md glass-modal animate-scale-in">
                <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/10">
                    <h3 className="font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors duration-200">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                <div className="p-5">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default Modal;
