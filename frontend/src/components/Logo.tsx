import { Link } from "react-router-dom";

const Logo = (props: {
  url?: string;
  containerClass?: string;
  fontSize?: string;
  small?: boolean;
}) => {
  const { url = "/", fontSize = "24px", containerClass, small = false } = props;
  return (
    <div
      className={`flex items-center justify-center sm:justify-start  ${containerClass}`}
    >
      <Link
        to={url}
        className="rounded-lg px-2 flex items-center border-2 justify-center  bg-gradient-to-br from-blue-300 to-primary to-90%"
      >
        <span className="font-bold text-gray-50" style={{ fontSize: fontSize }}>
          E<span className={`${small && "hidden"}`}>MC2</span>
        </span>
      </Link>
    </div>
  );
};

export default Logo;
