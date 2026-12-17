JAKE THE DOG: OPERATION STRAWBERRY
Version 1.0

PLAY ON WINDOWS OR MAC

1. Download Operation_Strawberry_V1.0.html and put it somewhere you can find
   it again, such as Documents. You can play without an internet connection.
2. Double-click the file or use Open With to choose a current desktop browser.
   Chrome, Edge, Firefox and Safari are suitable modern browsers. If you see
   text or a file preview, open the HTML in the browser itself.
3. Choose New game or Continue. Your first click lets the browser play sound.

Move with the arrow keys or A and D. Jump with Space, W or Up. Hold Jump for
more height. Bark or interact with E. Use Zoomies with Shift or X. Press
Escape to pause and Enter to advance dialogue. Press S to skip a conversation.
Pause has separate Music and Effects settings and a 30 FPS option.

PLAY ON IPHONE

Open the game's private web address in Safari. Use the touch controls at the
bottom, holding a direction with one thumb and jumping or barking with the
other. Rotate sideways if you want more room. iPhone Files provides an HTML
preview. For full gameplay, load the game in Safari from a private web host
or use the local Wi-Fi method below.

PLAY OVER YOUR TRUSTED LOCAL WI-FI

1. On a Windows or Mac computer, extract the Complete ZIP into a folder.
   Keep Operation_Strawberry_V1.0.html with the three phone launcher files.
2. On Windows, double-click PLAY_ON_PHONE.cmd. Allow access on private
   networks if Windows Firewall asks. The launcher can run with Python 3 or
   with the supplied PowerShell fallback.
3. On Mac, open Terminal, type "cd " (including the space), drag the extracted
   folder into Terminal and press Return. Enter "python3 phone_server.py".
   This step uses Python 3 already installed on the Mac.
4. Connect the phone to the same trusted Wi-Fi. In Safari, enter the address
   shown by the launcher, including http:// and :8080. Keep the computer and
   launcher running during play. Stop the launcher with Ctrl+C when finished.

The launcher serves the game to devices on your local network. Use it on a
trusted private network. If Safari cannot connect, confirm both devices are
on the same Wi-Fi and that it allows devices to communicate.

HOST PRIVATELY IN FUTURE

Extract Operation_Strawberry_V1.0_Web.zip. Put its five files together on a
static web host that restricts access to the people you choose. Open that
folder's index page through the host's private HTTPS address. The files work
in a subfolder as well as at the top level. The manifest and icons support
adding the private page to the Home Screen when the browser allows it.
Normal play uses the host and works without optional service-worker caching.

KEEP AND TRANSFER YOUR PROGRESS

Continue loads your last checkpoint. Settings stay in the current browser
profile. The browser can keep separate saves for different web addresses,
profiles, devices or local file locations. Some browsers limit storage for
local HTML pages, and browser privacy settings can also remove local saves.

From the title screen, open Save backup and choose Download backup. Keep
Operation_Strawberry_Save.json somewhere you control. To transfer or recover
progress, open Save backup in the new installation, choose Select a backup file, pick
that JSON file, then choose Restore backup. Choose Continue after restoring.
Download a backup before moving the HTML, clearing browser data or changing
hosts. Your browser's sound and display options are stored separately.

KEEP THESE FILES

Operation_Strawberry_V1.0.html is the entire desktop game. Keep the Web ZIP
if you may host it privately later. Keep the Source ZIP so you can rebuild it.
The Complete ZIP collects those files, this guide, the launchers and the final
review. SHA256SUMS.txt lists fingerprints you can use to check your downloads.

REBUILD IN FUTURE

Extract the Source ZIP. Install Python 3.10 or later. Open a command prompt or
Terminal in the extracted folder and run "python build.py" on Windows or
"python3 build.py" on Mac. This creates index.html, the full desktop game.
Run build_web.py the same way to create the static website in the dist folder.
The build uses Python's standard library and can run offline. It uses the
included prepared artwork, game code and original audio score. The separate
soundtrack.mp3 is a listening copy. Regenerating it requires NumPy and FFmpeg.

Developers can install the optional test dependencies with
"python -m pip install -r requirements-test.txt" and install a test browser
with "python -m playwright install chromium". Run the checks with
"python -m unittest discover -s tests -p 'milestone*.py' -v". On Mac, use
python3 in place of python where appropriate. To rebuild the downloadable
archives, run "python package_release.py releases". From a Git checkout, add
"--revision HEAD" to build from the committed files.

The Source ZIP works independently of the Cloud workspace. The private
GitHub repository AdrianKudz/operation-strawberry is another source backup
for signed-in collaborators. Download the development branch
codex/milestone-1-foundation from the repository's Code menu, or keep the
precise version recorded in the Final Review.
