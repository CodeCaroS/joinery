<!-- Written by tests/behavior/screen-reader.test.js. Do not edit; update with npx vitest run -u. -->

# YearHeatmap: what a screen reader announces

Read from start to end with Guidepup's virtual screen reader, in React, Vue, Svelte and Jinja (all four are equal). A simulation of the W3C name and role rules, not a real screen reader.

## A year, the old way

1. document
1. grid, Reading 2026
1. caption, Reading 2026
1. rowgroup
1. row, Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec
1. gridcell
1. columnheader, Jan, column span 5
1. columnheader, Feb, column span 4
1. columnheader, Mar, column span 5
1. columnheader, Apr, column span 4
1. columnheader, May, column span 4
1. columnheader, Jun, column span 5
1. columnheader, Jul, column span 4
1. columnheader, Aug, column span 5
1. columnheader, Sep, column span 4
1. columnheader, Oct, column span 4
1. columnheader, Nov, column span 5
1. columnheader, Dec, column span 4
1. end of row, Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec
1. end of rowgroup
1. rowgroup
1. row, Mon
1. rowheader, Mon
1. gridcell
1. gridcell
1. button, 5 January 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 12 January 2026: Not read
1. end of gridcell
1. gridcell
1. button, 19 January 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 26 January 2026: Not read
1. end of gridcell
1. gridcell
1. button, 2 February 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 9 February 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 16 February 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 23 February 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 2 March 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 9 March 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 16 March 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 23 March 2026: Not read
1. end of gridcell
1. gridcell
1. button, 30 March 2026: Not read
1. end of gridcell
1. gridcell
1. button, 6 April 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 13 April 2026: Not read
1. end of gridcell
1. gridcell
1. button, 20 April 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 27 April 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 4 May 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 11 May 2026: Not read
1. end of gridcell
1. gridcell
1. button, 18 May 2026: Not read
1. end of gridcell
1. gridcell
1. button, 25 May 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 1 June 2026: Not read
1. end of gridcell
1. gridcell
1. button, 8 June 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 15 June 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 22 June 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 29 June 2026: Not read
1. end of gridcell
1. gridcell
1. button, 6 July 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 13 July 2026: Not read
1. end of gridcell
1. gridcell
1. button, 20 July 2026: Not read
1. end of gridcell
1. gridcell
1. button, 27 July 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 3 August 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 10 August 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 17 August 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 24 August 2026: Not read
1. end of gridcell
1. gridcell
1. button, 31 August 2026: Not read
1. end of gridcell
1. gridcell
1. button, 7 September 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 14 September 2026: Not read
1. end of gridcell
1. gridcell
1. button, 21 September 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 28 September 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 5 October 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 12 October 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 19 October 2026: Not read
1. end of gridcell
1. gridcell
1. button, 26 October 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 2 November 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 9 November 2026: Not read
1. end of gridcell
1. gridcell
1. button, 16 November 2026: Not read
1. end of gridcell
1. gridcell
1. button, 23 November 2026: Not read
1. end of gridcell
1. gridcell
1. button, 30 November 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 7 December 2026: Not read
1. end of gridcell
1. gridcell
1. button, 14 December 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 21 December 2026: Not read, current date
1. end of gridcell
1. gridcell
1. button, 28 December 2026: Not read
1. end of gridcell
1. end of row, Mon
1. row, Tue
1. rowheader, Tue
1. gridcell
1. gridcell
1. button, 6 January 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 13 January 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 20 January 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 27 January 2026: Not read
1. end of gridcell
1. gridcell
1. button, 3 February 2026: Not read
1. end of gridcell
1. gridcell
1. button, 10 February 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 17 February 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 24 February 2026: Not read
1. end of gridcell
1. gridcell
1. button, 3 March 2026: Not read
1. end of gridcell
1. gridcell
1. button, 10 March 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 17 March 2026: Not read
1. end of gridcell
1. gridcell
1. button, 24 March 2026: Not read
1. end of gridcell
1. gridcell
1. button, 31 March 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 7 April 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 14 April 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 21 April 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 28 April 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 5 May 2026: Not read
1. end of gridcell
1. gridcell
1. button, 12 May 2026: Not read
1. end of gridcell
1. gridcell
1. button, 19 May 2026: Not read
1. end of gridcell
1. gridcell
1. button, 26 May 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 2 June 2026: Not read
1. end of gridcell
1. gridcell
1. button, 9 June 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 16 June 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 23 June 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 30 June 2026: Not read
1. end of gridcell
1. gridcell
1. button, 7 July 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 14 July 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 21 July 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 28 July 2026: Not read
1. end of gridcell
1. gridcell
1. button, 4 August 2026: Not read
1. end of gridcell
1. gridcell
1. button, 11 August 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 18 August 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 25 August 2026: Not read
1. end of gridcell
1. gridcell
1. button, 1 September 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 8 September 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 15 September 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 22 September 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 29 September 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 6 October 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 13 October 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 20 October 2026: Not read
1. end of gridcell
1. gridcell
1. button, 27 October 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 3 November 2026: Not read
1. end of gridcell
1. gridcell
1. button, 10 November 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 17 November 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 24 November 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 1 December 2026: Not read
1. end of gridcell
1. gridcell
1. button, 8 December 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 15 December 2026: Not read
1. end of gridcell
1. gridcell
1. button, 22 December 2026: Not read
1. end of gridcell
1. gridcell
1. button, 29 December 2026: Not read
1. end of gridcell
1. end of row, Tue
1. row, Wed
1. rowheader, Wed
1. gridcell
1. gridcell
1. button, 7 January 2026: Not read
1. end of gridcell
1. gridcell
1. button, 14 January 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 21 January 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 28 January 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 4 February 2026: Not read
1. end of gridcell
1. gridcell
1. button, 11 February 2026: Not read
1. end of gridcell
1. gridcell
1. button, 18 February 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 25 February 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 4 March 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 11 March 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 18 March 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 25 March 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 1 April 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 8 April 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 15 April 2026: Some pages
1. end of gridcell
1. gridcell
1. button, 22 April 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 29 April 2026: A chapter
1. end of gridcell
1. gridcell
1. button, 6 May 2026: Not read
1. end of gridcell
1. gridcell

Cut after 400 steps: the rest reads the same way.
