export default function WarnBox({ children }) {
  return (
    <div className="warn-box">
      <span className="warn-icon">!</span>
      <p>{children}</p>
    </div>
  )
}
