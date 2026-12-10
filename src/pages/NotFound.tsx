import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-background text-center px-4">
    <div>
      <h1 className="text-6xl font-bold text-primary mb-2">404</h1>
      <p className="text-muted-foreground mb-6">This page could not be found.</p>
      <Link to="/" className="text-primary underline">Back to home</Link>
    </div>
  </div>
);
export default NotFound;
