import Button from '../components/ui/Button';
import usePageTitle from '../utils/usePageTitle';

export default function NotFound({ message = 'The page you are looking for has evaporated.' }) {
  usePageTitle('Page not found');
  return (
    <section className="container-luxe flex min-h-[80vh] flex-col items-center justify-center pt-24 text-center">
      <span className="font-serif text-8xl text-gold/40">404</span>
      <h1 className="mt-4 font-serif text-4xl text-ivory sm:text-5xl">Not found</h1>
      <p className="mt-4 max-w-md text-[15px] text-mist">{message}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Button to="/shop">Browse perfumes</Button>
        <Button to="/" variant="outline">Back home</Button>
      </div>
    </section>
  );
}
