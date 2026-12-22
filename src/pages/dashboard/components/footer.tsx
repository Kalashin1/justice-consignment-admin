const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white px-4 py-5">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-1 text-center text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p>&copy; {new Date().getFullYear()} Consignment Operations</p>
        <p>Shipment management workspace</p>
      </div>
    </footer>
  );
};

export default Footer;
