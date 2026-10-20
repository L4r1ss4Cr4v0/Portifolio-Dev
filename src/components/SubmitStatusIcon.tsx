import { AnimatePresence, motion } from "framer-motion";

// Tempos inspirados no StatusMark do React Bits
const SPIN_DURATION = 1.3; // s por volta (linear)
const ARC_LENGTH = 0.68; // fração do círculo que o arco ocupa
const DRAW_DURATION = 0.37; // s para desenhar o visto / X
const DRAW_DELAY = 0.12; // s de pausa antes de começar a desenhar
const DRAW_EASE = [0.23, 1, 0.32, 1] as const; // começa rápido, desacelera

const STROKE = 2.5;
const R = 12 - STROKE / 2 - 1;

// Entrada/saída com blur + escala
const swap = {
  initial: { opacity: 0, scale: 0.5, filter: "blur(4px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: {
    opacity: 0,
    scale: 0.5,
    filter: "blur(4px)",
    transition: { duration: 0.15, ease: "easeIn" },
  },
};

const svgProps = {
  viewBox: "0 0 24 24",
  className: "size-5",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: STROKE,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// Traço que se desenha com pathLength. O opacity 0 -> 1 instantâneo evita o
// "pontinho" que o traço arredondado mostra com pathLength 0.
function Stroke({
  d,
  delay = 0,
  duration = DRAW_DURATION,
}: {
  d: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.path
      d={d}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{
        pathLength: { duration, delay: DRAW_DELAY + delay, ease: DRAW_EASE },
        opacity: { duration: 0, delay: DRAW_DELAY + delay },
      }}
    />
  );
}

function Spinner() {
  return (
    <motion.svg
      {...svgProps}
      animate={{ rotate: 360 }}
      transition={{ duration: SPIN_DURATION, ease: "linear", repeat: Infinity }}
    >
      {/* trilho fraco + arco girando */}
      <circle cx="12" cy="12" r={R} strokeOpacity={0.2} />
      <circle
        cx="12"
        cy="12"
        r={R}
        pathLength={1}
        strokeDasharray={`${ARC_LENGTH} ${1 - ARC_LENGTH}`}
        transform="rotate(-90 12 12)"
      />
    </motion.svg>
  );
}

function Check() {
  return (
    <svg {...svgProps}>
      <Stroke d="M5.25 12.4 9.75 16.9 19.1 7.1" />
    </svg>
  );
}

function Cross() {
  return (
    <svg {...svgProps}>
      <Stroke d="M7 7 17 17" duration={0.22} />
      <Stroke d="M17 7 7 17" duration={0.22} delay={0.12} />
    </svg>
  );
}

type Props = { state: "loading" | "success" | "error" };

export function SubmitStatusIcon({ state }: Props) {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={state}
        className="flex"
        variants={swap}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ type: "spring", duration: 0.3, bounce: 0 }}
      >
        {state === "loading" ? (
          <Spinner />
        ) : state === "success" ? (
          <Check />
        ) : (
          <Cross />
        )}
      </motion.span>
    </AnimatePresence>
  );
}
