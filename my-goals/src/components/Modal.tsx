export default function Modal({ children, close }: any) {
  return (
    <div
      className="fixed inset-0 z-20 bg-black/40 flex items-center justify-center p-4"
      onClick={close}
    >
      <div
        className="box w-full max-w-md max-h-full overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
