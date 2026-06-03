const ErrorAlert = ({ message }) => {
  return (
    <div
      className="bg-white text-red-800 font-semibold text-sm px-4 py-2 rounded shadow-md flex items-center"
      role="alert"
    >
      <span className="ml-2 text-sm">⚠️ {message}</span>
    </div>
  );
};

export default ErrorAlert;
