# When it stutters

"It feels slow" is two different problems. Too long, or a weak curve: section 4 of the main page. Dropped frames: here.

**See it first.** A fast machine hides it. Record a performance trace with the processor slowed 4 times, or use an ordinary phone, and say which. Write down the number of long frames, change one thing, and record the same again.
If the number didn't move, take the change out.

Then in this order:

1. **What is animated?** `width`, `height`, `top`, `margin` and the like lay the page out again on every frame. Use `transform` and `opacity`, or `clip-path`.
2. **When does it run?** If it only stutters while a page opens or data arrives, the main thread is busy. CSS transitions and the Web Animations API can carry on without it; anything drawn from JavaScript stops. In Motion, layout animations
   (`layout`, `layoutId`) always run on the main thread, and `x`, `y` and `scale` do before version 14.2. Start the heavy work after the movement, or use CSS for that one.
3. **What happens on every frame?** React state set while scrolling or dragging, a style read after a style was written, a CSS variable changed on a parent: each makes the browser recalculate far more than the thing that moves. Write `transform` on the element itself.
4. **What is expensive to paint?** A blur over about 20px, a large shadow or a `backdrop-filter` that moves or changes. Keep it still and fade it, or make it smaller.
5. **`will-change` last,** on the one element that needs it, and only when the trace shows it helps. It fixes neither a wrong property nor a busy page.
