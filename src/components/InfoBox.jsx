export default function InfoBox({ children }) {
  return (
    <div className="info-box">
      <span className="info-icon">i</span>
      <p>{children}</p>
    </div>
  )
}
