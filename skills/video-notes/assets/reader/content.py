# Everything about one video that is not a chapter. One source for the page and the Markdown archive.
# Inline marks: **bold**, `code`, [text](url), [[m:ss]] = link to that moment, ~~text~~ = words that only make sense beside a picture.
# Curly double quotes are only for words said or shown in the video; check_page.py looks every one of them up.

PAGE_DIR = 'FILL'        # the published folder, as a full path
VID = 'FILL'             # the YouTube id
KEY = 'FILL'             # three letters of its own: readers' settings are stored under this name
NAME = 'FILL'            # short page name, in the tab and above the contents
VTITLE = 'FILL'          # the video's own title
CHANNEL = 'FILL'
CHANNELURL = 'FILL'
DATE = 'FILL'            # as people write it: 24 December 2026
LENGTH = 'FILL'          # 14 minutes
LIVE = 'FILL'            # where the page will be; 'index.html' while the address isn't known
ABOUT = 'FILL'           # one sentence on the page, for link previews and search results
IN_SEARCH = False        # study notes with frames from someone else's video stay out of search engines unless the user wants them in
# the typeface: this link loads it, and `font:` on `body` in style.css uses it
FONT = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&display=swap'

H1 = 'FILL'              # what the reader takes away, not the video's title
LEAD = 'FILL'
TOPNAME = 'FILL'         # what the large picture calls the top of the page, such as: The finished film
HERO = dict(img='hero', alt='FILL', cap='FILL [[0:00]]')
START = 'Start with the short version'
OVERTITLE = 'The short version'
OVERNOTE = 'In a hurry? FILL'
MARK = 'Everything in quotation marks is said or shown in the video. Blocks called **Taking it further** were written for these notes and are not from the video.'
BACKNOTE = 'The story ends here. Below is everything to come back to: {ideas} ideas, the mistakes, the prompts, a checklist, the terms and the transcript.'
FOOT = 'Personal study notes on a video by FILL. Pictures are frames from the video.'

# the short version, or what the reader will be able to do: (id of the part, name, one sentence).
# One line for every part that has a number in chapters.py, in the same order. STEPWORD stands before that number:
# 'Part' if the video counts steps of its own
STEPS = []
STEPWORD = 'Step'
# a row of pictures under the video: (picture, name, id it leads to), and (time, caption)
STRIP = []
STRIPCAP = ('0:00', '')
# corner colour of slides whose dark ground should melt into the page, as (r, g, b), or None
SLIDE_GROUND = None

# id: (title, text, from the video?, time or '' if it stands only in the description). [Square brackets] are parts to replace
PROMPTS = {}

FIXINTRO = 'What goes wrong in the video, and what fixed it.'
FIXES = []               # (time, what you see, why it happens, what fixed it)
CHECKTITLE = 'Checklist'
CHECKS = []              # (group, [things to tick])
GLOSS = []               # (term, meaning)

# words read on screen that quotes may come from, and captions heard wrongly: (heard, right)
SCREEN = []
FIXCAP = []
SRC = [f'**The video:** [{VTITLE}](https://www.youtube.com/watch?v={VID}), by [{CHANNEL}]({CHANNELURL}), {DATE}.',
       '**The pictures** are frames from the video.',
       '**The transcript** is YouTube’s automatic one, with small mistakes corrected by hand.']
# only true of the visual page, so not in the archive
SRCWEB = ['**YouTube:** this page loads YouTube’s player when it opens, so YouTube and Google can see the visit.']
