import { motion } from "framer-motion";
import "./floatingbg.css";

const FloatingBackground = () => {
  return (
    <div className="floating-bg">
      <motion.div
        className="orb orb1"
        animate={{
          x: [0, 120, 0],
          y: [0, -80, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="orb orb2"
        animate={{
          x: [0, -100, 0],
          y: [0, 120, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeIn",
        }}
      />

      <motion.div
        className="orb orb3"
        animate={{
          x: [0, 60, 0],
          y: [0, 80, 0],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeOut",
        }}
      />
    </div>
  );
};

export default FloatingBackground;