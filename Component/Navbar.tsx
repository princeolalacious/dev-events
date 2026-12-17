import Link from "next/link";
import Image from "next/image";

const Navbar = () => {
  return (
    <header>
      <nav>
        <Link href="/" className="logo">
          <Image
            src="/icons/logo.png"
            alt="DevEvent home"
            width={24}
            height={24}
          />
          <p>DevEvent</p>
        </Link>

        <ul className="list-none">
          <li className="list-none">
            <Link href="/">Home</Link>
          </li>
          <li className="list-none">
            <Link href="/events">Events</Link>
          </li>
          <li className="list-none">
            <Link href="/create-event">Create Event</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
