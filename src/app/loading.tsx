const skeleton = 'animate-pulse bg-[#eae3da] motion-reduce:animate-none';

export default function Loading() {
  return (
    <main className="min-h-screen bg-paper pb-16" aria-busy="true" aria-label="Загружается магазин Fleuré">
      <div className={`h-[34px] w-full ${skeleton}`} />
      <header className="flex h-[86px] items-center justify-between border-b border-[var(--line)] px-[5vw] max-[760px]:h-[72px] max-[760px]:px-[18px]">
        <span className={`h-[29px] w-[110px] max-[760px]:w-[95px] ${skeleton}`} />
        <span className={`h-[13px] w-[12%] max-[760px]:hidden ${skeleton}`} />
        <span className={`h-[13px] w-[12%] max-[760px]:hidden ${skeleton}`} />
        <span className={`h-[13px] w-[12%] max-[760px]:hidden ${skeleton}`} />
      </header>

      <section className="mx-auto my-12 grid min-h-[480px] w-[90%] max-w-[1320px] grid-cols-1 gap-[7vw] md:grid-cols-2 max-[760px]:my-0 max-[760px]:mb-[54px] max-[760px]:w-full max-[760px]:gap-0">
        <div className="flex flex-col justify-center gap-4 max-[760px]:px-[22px] max-[760px]:py-[45px]">
          <i className={`h-[9px] w-[180px] ${skeleton}`} />
          <b className={`h-[34px] w-[90%] max-[760px]:h-[25px] ${skeleton}`} />
          <b className={`h-[34px] w-[72%] max-[760px]:h-[25px] ${skeleton}`} />
          <b className={`h-[34px] w-[90%] max-[760px]:h-[25px] ${skeleton}`} />
          <span className={`mt-[10px] h-[58px] w-[70%] ${skeleton}`} />
        </div>
        <div className={`min-h-[450px] ${skeleton} max-[760px]:min-h-[300px]`} />
      </section>

      <section className="mx-auto w-[90%] max-w-[1320px] max-[760px]:w-[calc(100%_-_36px)]">
        <div className="mb-[26px] flex flex-col gap-[13px]">
          <span className={`h-2 w-[120px] ${skeleton}`} />
          <b className={`h-[42px] w-[310px] ${skeleton}`} />
          <i className={`h-[10px] w-[230px] ${skeleton}`} />
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-[22px]">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="flex flex-col gap-[10px]" key={index}>
              <div className={`aspect-[0.8] ${skeleton}`} />
              <span className={`mt-[6px] h-[7px] w-[40%] ${skeleton}`} />
              <b className={`h-[18px] w-[80%] ${skeleton}`} />
              <i className={`h-2 w-[62%] ${skeleton}`} />
            </div>
          ))}
        </div>
      </section>
      <span className="sr-only" role="status">Загружаем коллекцию Fleuré…</span>
    </main>
  );
}
