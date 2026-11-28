# react-honey-hooks

Small, typed React hooks for browser behaviour. These are the ideas the hooks share, so each
one means the same thing in every hook.

## Delays

**One-shot delay**:
How long to wait before something happens once, as in a timeout or a long press. Zero means
"after the current task"; a negative, `NaN` or infinite delay turns it off.
_Avoid_: timeout (for the delay itself), wait

**Repeating delay**:
The gap between repeats of something that recurs, as in an interval or polling. It must be more
than zero and finite, otherwise the repeat is off.
_Avoid_: period, frequency

**Rate-limit delay**:
How long debouncing or throttling holds calls back. Zero or less is no delay, and `Infinity`
holds them until they are flushed, cancelled or the component unmounts.
_Avoid_: wait, interval

## Elements and the page

**Ref target**:
The element a ref holds at a given render, which a hook observes or listens to. It can be
missing, appear later or change between renders.
_Avoid_: target element, node

**Page store**:
State that belongs to the whole page, such as visibility, the connection, focus, the URL's query
string, storage or cookies, which every hook reading it shares.
_Avoid_: global state, external store (for the shared state itself)

## Async work

**Run**:
One call of an async function by a hook. Starting a new run aborts the one in progress, and only
the latest run's result counts.
_Avoid_: request, job, attempt
