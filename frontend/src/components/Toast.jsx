function Toast ({ message}) {
    return (
        <div className="fixed top-5 right-5 z-50 bg-green-500 text-white px-5 py-3 rounded-lg shadow-lg">
            <p className="text-sm font-medium">{message}</p>
        </div>
    )
}
export default Toast;