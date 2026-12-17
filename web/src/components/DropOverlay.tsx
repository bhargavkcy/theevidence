export function DropOverlay({ visible }: { visible: boolean }) {
  return (
    <div className={`drop-overlay${visible ? ' show' : ''}`} aria-hidden={!visible}>
      <div className="drop-inner">
        <div className="drop-heart">♥</div>
        <p className="display">Let it go here. We’ll keep it.</p>
      </div>
    </div>
  );
}
