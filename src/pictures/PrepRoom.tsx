export function PrepRoom() {
  return (
    <span className="pr">
      <span className="pr__answer"><small>Your answer</small>“I <mark>cached the results in Redis</mark>, so the page loads in 200 ms.”</span>
      <span className="pr__next"><small>Next question</small><b>You <mark>cached the results in Redis</mark>. What happens when the data changes?</b></span>
    </span>
  );
}
