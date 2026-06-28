import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCostLedger } from "../../hooks/useCostLedger";

gsap.registerPlugin(ScrollTrigger);

function formatPKR(value) {
  return Math.floor(value).toLocaleString("en-PK");
}

export default function Hero() {
  const rootRef = useRef(null);

  const headlineRef = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);

  const imageRef = useRef(null);

  const cardRef = useRef(null);
  const counterRef = useRef(null);

  const { total } = useCostLedger();

  /* ---------------- Counter Animation ---------------- */

  useEffect(() => {
    if (!counterRef.current) return;

    const obj = {
      value: Number(
        counterRef.current.dataset.value || 0
      ),
    };

    gsap.to(obj, {
      value: total,
      duration: 0.45,
      ease: "power2.out",
      overwrite: true,

      onUpdate() {
        counterRef.current.dataset.value = obj.value;

        counterRef.current.innerHTML = `
          <span class="text-[#1A56DB] text-base font-semibold mr-2">
            PKR
          </span>
          ${formatPKR(obj.value)}
        `;
      },
    });
  }, [total]);

  /* ---------------- Hero Entrance ---------------- */

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      tl.from(imageRef.current, {
        scale: 1.08,
        opacity: 0,
        duration: 1.2,
      })

        .from(
          headlineRef.current,
          {
            y: 60,
            opacity: 0,
            duration: 0.9,
          },
          "-=0.8"
        )

        .from(
          subRef.current,
          {
            y: 25,
            opacity: 0,
            duration: 0.6,
          },
          "-=0.45"
        )

        .from(
          ctaRef.current,
          {
            y: 20,
            opacity: 0,
            duration: 0.5,
          },
          "-=0.4"
        )

        .from(
          cardRef.current,
          {
            y: 35,
            opacity: 0,
            duration: 0.6,
          },
          "-=0.35"
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative min-h-screen overflow-hidden bg-zinc-100"
    >
      {/* Background */}

      <div className="absolute inset-0 overflow-hidden">

        <img
          ref={imageRef}
          src="https://images.unsplash.com/photo-1616422285623-13ff0162193c?auto=format&fit=crop&q=80&w=2000"
          alt="Automotive"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />

        <div className="absolute inset-0 bg-white/75" />

        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />

      </div>

      {/* Grid */}

      <div className="pointer-events-none absolute inset-0 opacity-[0.05]">

        <div className="mx-auto grid h-full max-w-[1700px] grid-cols-4">

          <div className="border-r border-black" />

          <div className="border-r border-black" />

          <div className="border-r border-black" />

        </div>

      </div>

      {/* Content */}

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1700px] items-center px-6 sm:px-12 lg:px-20">

        <div className="grid w-full items-center gap-16 lg:grid-cols-[1.2fr_0.8fr]">

          {/* LEFT */}

          <div>

            <p className="mb-5 text-xs font-bold uppercase tracking-[0.35em] text-[#1A56DB]">
              DRIVEIQ • VEHICLE ANALYTICS
            </p>

            <h1
              ref={headlineRef}
              className="max-w-4xl font-serif text-[3rem] font-black leading-none tracking-tight text-zinc-900 sm:text-[4.5rem] lg:text-[6rem] will-change-transform"
            >
              Know exactly
              <br />

              <span className="font-normal italic text-zinc-500">
                what your car
              </span>

              <br />

              costs to own.
            </h1>

            <p
              ref={subRef}
              className="mt-8 max-w-xl text-lg leading-8 text-zinc-700"
            >
              Track fuel expenses, maintenance costs, depreciation,
              and ownership trends in one place. DriveIQ gives you
              a complete picture of where your money goes every
              time you drive.
            </p>

            <div
              ref={ctaRef}
              className="mt-10 flex flex-wrap gap-4"
            >
              <button
                onClick={() =>
                  document
                    .getElementById("calculator-section")
                    ?.scrollIntoView({
                      behavior: "smooth",
                    })
                }
                className="rounded-xl bg-zinc-950 px-8 py-4 font-semibold text-white transition duration-300 hover:bg-[#1A56DB]"
              >
                Calculate Cost
              </button>

              <button
                className="rounded-xl border border-zinc-300 bg-white px-8 py-4 font-semibold text-zinc-900 transition hover:border-zinc-900"
              >
                Learn More
              </button>
            </div>

          </div>
                    {/* RIGHT */}

          <div
            ref={cardRef}
            className="flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-xl">

              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-400">
                LIVE OWNERSHIP COST
              </p>

              <div
                ref={counterRef}
                data-value="0"
                className="mt-6 text-5xl font-black tracking-tight text-zinc-900"
              >
                <span className="mr-2 text-base font-semibold text-[#1A56DB]">
                  PKR
                </span>
                0
              </div>

              <div className="mt-10 space-y-5">

                <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                  <span className="text-zinc-500">
                    Fuel Expenses
                  </span>

                  <span className="font-semibold">
                    Live
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                  <span className="text-zinc-500">
                    Maintenance
                  </span>

                  <span className="font-semibold">
                    Updated
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                  <span className="text-zinc-500">
                    Depreciation
                  </span>

                  <span className="font-semibold">
                    Included
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">
                    Insurance
                  </span>

                  <span className="font-semibold">
                    Optional
                  </span>
                </div>

              </div>

              <button
                onClick={() =>
                  document
                    .getElementById("calculator-section")
                    ?.scrollIntoView({
                      behavior: "smooth",
                    })
                }
                className="mt-10 w-full rounded-xl bg-[#1A56DB] py-4 font-semibold text-white transition hover:bg-blue-700"
              >
                Open Calculator
              </button>

            </div>
          </div>

        </div>
      </div>

      {/* Bottom Stats */}

      <div className="relative z-10 border-t border-zinc-200 bg-white/90">

        <div className="mx-auto grid max-w-[1700px] grid-cols-2 gap-10 px-6 py-8 sm:px-12 lg:grid-cols-4 lg:px-20">

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-400">
              Fuel
            </p>

            <p className="mt-2 text-2xl font-bold text-zinc-900">
              Real-Time
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-400">
              Maintenance
            </p>

            <p className="mt-2 text-2xl font-bold text-zinc-900">
              Smart Logs
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-400">
              Depreciation
            </p>

            <p className="mt-2 text-2xl font-bold text-zinc-900">
              Auto Calculated
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-400">
              Reports
            </p>

            <p className="mt-2 text-2xl font-bold text-zinc-900">
              Export Ready
            </p>
          </div>

        </div>

      </div>

    </section>
  );
}