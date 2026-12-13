function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="card state-box" role="status" aria-live="polite">
      <div className="spinner" />
      <p className="state-desc" style={{ margin: 0 }}>
        {message}
      </p>
    </div>
  );
}

export default LoadingSpinner;
