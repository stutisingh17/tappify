export default function VerifiedBadge({ verified, method, size = 'md' }) {
  if (!verified) {
    return <span className="badge-unverified">Unverified</span>;
  }
  const label = method === 'gst' ? 'GST Verified' : 'DigiVerified';
  return (
    <span className="badge-verified" title={`Verified via ${method === 'gst' ? 'GST' : 'DigiLocker'}`}>
      <svg width={size === 'sm' ? 10 : 12} height={size === 'sm' ? 10 : 12} viewBox="0 0 16 16" fill="none">
        <path d="M8 1l2 1.6 2.5.2 1 2.3 1.9 1.5-.7 2.4.7 2.4-1.9 1.5-1 2.3-2.5.2L8 17l-2-1.6-2.5-.2-1-2.3L.6 11.4l.7-2.4-.7-2.4L2.5 5l1-2.3 2.5-.2L8 1z" fill="currentColor" opacity="0.25"/>
        <path d="M5.5 8.2l1.8 1.8 3.2-3.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {label}
    </span>
  );
}
