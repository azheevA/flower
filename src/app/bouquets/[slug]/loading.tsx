const skeleton = 'animate-pulse bg-[#eae3da] motion-reduce:animate-none';

export default function ProductLoading() {
  return (
    <main className="min-h-screen bg-paper pb-16" aria-busy="true" aria-label="Загружается букет">
      <div className={`h-[34px] w-full ${skeleton}`} />
      <header className="flex h-[76px] items-center justify-between border-b border-[var(--line)] px-[5vw] max-[760px]:h-[72px]">
        <span className={`h-[15px] w-[130px] ${skeleton}`} />
        <span className={`h-[15px] w-[130px] ${skeleton}`} />
        <span className={`h-[15px] w-[130px] ${skeleton}`} />
      </header>

      <div className="mx-auto my-[30px] flex w-[90%] max-w-[1320px] gap-3">
        <i className={`h-2 w-[55px] ${skeleton}`} />
        <i className={`h-2 w-[55px] ${skeleton}`} />
        <i className={`h-2 w-[55px] ${skeleton}`} />
      </div>

      <section className="mx-auto grid w-[90%] max-w-[1320px] grid-cols-1 gap-[7vw] md:grid-cols-[1.05fr_0.85fr] max-[760px]:gap-[25px]">
        <div>
          <div className={`aspect-[1.05] md:aspect-[0.82] ${skeleton}`} />
          <div className="mt-[10px] grid grid-cols-3 gap-[10px]">
            <i className={`aspect-[1.2] ${skeleton}`} />
            <i className={`aspect-[1.2] ${skeleton}`} />
            <i className={`aspect-[1.2] ${skeleton}`} />
          </div>
        </div>
        <div className="flex flex-col items-start gap-[17px] pt-[25px] max-[760px]:pt-0">
          <i className={`h-2 w-[120px] ${skeleton}`} />
          <b className={`h-[35px] w-[90%] ${skeleton}`} />
          <b className={`h-[35px] w-[62%] ${skeleton}`} />
          <span className={`h-[11px] w-full ${skeleton}`} />
          <span className={`h-[11px] w-full ${skeleton}`} />
          <div className="mt-[18px] grid w-full grid-cols-3 gap-[9px]">
            <i className={`h-[63px] ${skeleton}`} />
            <i className={`h-[63px] ${skeleton}`} />
            <i className={`h-[63px] ${skeleton}`} />
          </div>
          <div className={`mt-3 h-[55px] w-full ${skeleton}`} />
        </div>
      </section>
      <span className="sr-only" role="status">Загружаем страницу букета…</span>
    </main>
  );
}
