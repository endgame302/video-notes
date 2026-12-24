# pictures cut out of a frame. name: (source, box or None, time in the video, enlarge)
# source: '029' is slide 29 of slides.txt; '7:49.5' is a moment of its own. box: (left, top, right, bottom) in the full frame
# hero: the first picture, edge to edge. open-<part>: how a part begins. <name>-a and <name>-b: two pictures to compare,
# which must lie on each other exactly: same size, same place
CUTS = {
    # 'hero': ('13:23.8', None, '13:23', 1),
}
# these stay as wide as they are; all others are at most 1600 on the page
FULL = ('hero',)
