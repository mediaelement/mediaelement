# API and Configuration

* [Attributes](#attributes)
* [Configuration](#configuration)
	* [Standalone](#standalone)
	* [MediaElementPlayer](#player)
* [API](#api)
	* [Properties](#properties)
	* [Methods](#methods)
	* [Events](#events)


<a id="attributes"></a>
## Attributes

`MediaElement` supports the following `video`/`audio` tag attributes:

Attribute | Description
-------- | ------------
autoplay |	Specifies that the video will start playing as soon as it is ready. [Make sure to follow autoplay policies.](#autoplay)
class | Specifies one or more class names for an element (refers to a class in a style sheet)
controls | Specifies that video controls should be displayed (such as a play/pause button etc).
crossorigin | Configures CORS requests for the media and determines whether the browser exposes the full media information.
id | Specifies a unique id for an element; if not specified, the plugin will create one automatically
height | Sets the height of the video player in pixels; you can also indicate percentages
loop |	Specifies that the video will start over again, every time it is finished
muted |	Specifies that the audio output of the video should be muted
playsinline | Allows video to play inline instead of entering fullscreen playback on supporting mobile browsers
poster | Specifies an image to be shown while the video is downloading, or until the user hits the play button. Generally, a PNG or JPEG image. If not specified, the player will use the background color specified in the style sheet
preload	| Specifies if and how the author thinks the video should be loaded when the page loads; possible values: `auto`, `metadata` or `none` (recommended)
src	| Specifies the URL of the video file; this value can also be indicated with `source` tags (refer to the [Multiple Codecs](installation.md#multi-codecs) section for more information)
style | Specifies an inline CSS style for an element
tabindex | Specifies the tabbing order of an element. To avoid the keyboard to focus on this element, use `-1`; otherwise, `0`
title | Specifies extra information about an element
width | Sets the width of the video player in pixels; you can also indicate percentages

The following markup displays all the attributes listed above for more clarity:
```html
<video autoplay controls class="player" id="player1" height="360"
	width="100%" loop muted poster="/path/to/poster.jpg"
	preload="none" src="/path/to/media.mp4"
	style="max-width: 100%" tabindex="0" title="MediaElement">
</video>
```

<a id="autoplay"></a>
### Autoplay
`autoplay` policies have changed. You may experience an error if you try to execute `play` programmatically or via `autoplay` attribute with MediaElement, unless `muted` attribute is specified: https://developer.mozilla.org/en-US/docs/Web/Media/Autoplay_guide

<a id="configuration"></a>
## Configuration

<a id="standalone"></a>
### Standalone

As a standalone library, _MediaElement.js_ can be configured using the following settings.

Parameter | Type | Default | Description
------ | --------- | ------- | --------
renderers | array | `[]` | List of the renderers to use
fakeNodeName | string | `div` | Name of MediaElement container
iconSprite | string | `mejs-controls.svg` | Path and file for svg icon sprite
success | callback | | Action(s) that will be executed as soon as the source is loaded; passes 2 arguments: `media` (the wrapper that mimics all the native events/properties/methods for all renderers) and `node` (the original HTML `video`, `audio` or `iframe` tag where the media was loaded originally; if `html5` is being used, `media` and `node` are the basically the same)
error | callback | | Action(s) that will be executed if source doesn't load for any reason. Passes same arguments as `success`
dailymotion | object | | See [Documentation](https://developer.dailymotion.com/player)
dash | object | | Accepts `debug`, `drm` (an object containing protected/licensed streaming configuration; read [here](https://github.com/Axinom/drm-quick-start) for more information), `path` (the `dash.js` URL/local path), and `robustnessLevel` parameters
facebook | object | | See [Documentation](https://developers.facebook.com/docs/plugins/embedded-video-player/api#setup) (and a custom `lang` parameter to indicate the FB SDK language)
hls | object | | See [Documentation](https://github.com/dailymotion/hls.js/blob/master/API.md#fine-tuning) (and a custom `path` parameter to indicate where to load library)
youtube | object | | See [Documentation](https://developers.google.com/youtube/player_parameters#Parameters); also, a custom `nocookie` parameter to switch to YouTube's no-cookie URL and `imageQuality` parameter if user decides to use Image API to load a YouTube poster based on YouTube video ID (possible values: `default`, `hqdefault`, `mqdefault`, `sddefault` and `maxresdefault`)

**Notes**
1. Vimeo, Soundcloud, and Twitch do not currently expose renderer-specific configuration.
2. To use DRM with M(PEG)-DASH, make sure CORS are configured correctly, and also your site **MUST** be using SSL.
3. Both `success` and `error` will be available for both `MediaElement` and `MediaElementPlayer`; however, when using `MediaElementPlayer`, a third argument is passed: `instance`, which gives access to the methods associated to the `MediaElementPlayer` class.
4. When using `MediaElementPlayer`, `error` arguments will be: `error` (the details on the error event), `media` and `node`.

<a id="player"></a>
### MediaElementPlayer

Including the above, _MediaElementPlayer_ object allows the following extra configuration elements.

Parameter | Type | Default | Description
------ | --------- | ------- | --------
classPrefix | string | `mejs__` | Class prefix for player elements
poster | string | _(empty)_ | Poster URL that overrides `poster` attribute
showPosterWhenEnded | boolean | `false` | Show the poster when the video ends (requires `autoRewind` to be `true`)
showPosterWhenPaused | boolean | `false` | When the video is paused, show the poster
defaultVideoWidth | number | `480` | Default width if the `<video>` width is not specified
defaultVideoHeight | number | `270` | Default height if the `<video>` height is not specified
videoWidth | number | `-1` | If set, overrides `<video>` width
videoHeight | number | `-1` | If set, overrides `<video>` height
defaultAudioWidth | number | `400` | Default width for audio player if the user doesn't specify
defaultAudioHeight | number | `40` | Default height for audio player if the user doesn't specify
defaultSeekBackwardInterval | function |  | Default amount to move back when back key is pressed. Default callback is represented like: `function(media) {return (media.duration * 0.05);}`
defaultSeekForwardInterval | function |  | Default amount to move forward when forward key is pressed. Default callback is represented like: `function(media) {return (media.duration * 0.05);}`
setDimensions | boolean | `true` | Set dimensions via JS instead of CSS
audioWidth | number | `-1` | Width of audio player
audioHeight | number| `-1` | Height of audio player
startVolume | number | `0.8` | Initial volume when the player starts; represented as a number from `0` to `1`
loop | boolean | `false` | Whether to loop or not media
autoRewind | boolean | `true` | Rewind to beginning when media ends
enableAutosize | boolean | `true` | Resize to media dimensions
timeFormat | string | _(empty)_ | Time format to use. Default: `'mm:ss'`. Supported units: `h`: hour, `m`: minute, `s`: second and `f`: frame count. If use 2 letters, 2 digits will be displayed (`hh:mm:ss`)
alwaysShowHours | boolean | `false` | Force the hour marker (`##:00:00`)
showTimecodeFrameCount | boolean| `false` | Whether to show frame count in timecode (`##:00:00:00`)
framesPerSecond | number | `25` | Used when `showTimecodeFrameCount` is set to `true`
alwaysShowControls | boolean | `false` | Keep the controls visible instead of automatically hiding them
hideVideoControlsOnLoad | boolean | `false` | Hide the video controls while media is loading
hideVideoControlsOnPause | boolean | `false` | Hide the video controls while media is paused
clickToPlayPause | boolean | `true` | Enable click video element to toggle play/pause
controlsTimeoutDefault | number | `1500` | Time in ms to hide controls
controlsTimeoutMouseEnter | number | `2500` | Time in ms to trigger the timer when mouse moves
controlsTimeoutMouseLeave | number | `1000` | Time in ms to trigger the timer when mouse leaves
iPadUseNativeControls | boolean | `false` | Force iPad's native controls
iPhoneUseNativeControls | boolean | `false` | Force iPhone's native controls
AndroidUseNativeControls | boolean | `false` | Force Android's native controls
features | array | `[...]` | List of features/plugin to use in the player; some will be included in the control bar (by default IN STRICT ORDER: `playpause`, `current`, `progress`, `duration`, `tracks`, `volume`, `fullscreen`)
useDefaultControls | boolean | `false` | If set to `true`, all the default control elements listed in `features` above will be used, and the features will append any other plugins indicated in `features`. This approach is used mostly when adding more plugins WITHOUT modifying the elements in the control bar in any capacity
isVideo | boolean | `true` | Only for dynamic purposes
stretching | string | `auto` | Stretching modes for video player. If `auto` is set, player will try to find the `max-width` and `max-height` CSS styles to turn it into `responsive` mode; otherwise, will set the dimensions specified in the tag (same as setting this option as `none`). The `fill` mode will try to use the available space to make the video fit and, when window is resized, it will crop the dimensions to center it according to the available space.
enableKeyboard | boolean | `true` | Turns keyboard support on and off for this instance
pauseOtherPlayers | boolean | `true` | When focused player starts, it will pause other players
ignorePauseOtherPlayersOption | boolean | `false` | When `true`, this player is not paused when another player uses `pauseOtherPlayers`
secondsDecimalLength | number | `0` | Number of decimal places to show if frames are shown
customError | string/callback | `null` | If error happens, set up customized HTML message through a string or a function. The function has 2 parameters: `media` (the wrapper that mimics all the native events/properties/methods for all renderers) and `node` (the original HTML `video`, `audio` or `iframe` tag where the media was loaded originally)
keyActions | array | `[...]` | Keyboard actions to trigger different actions. Accepts an array of objects in the format: `{keys: [1,2,3...], action: function(player, media, key, event) { ... }}`. The built-in actions are registered by the modules in [`src/js/features`](../src/js/features).
duration | number | `0` | Initial duration override. A positive value is displayed by the duration feature when the renderer cannot provide a duration.
timeAndDurationSeparator | string | `<span> &#124; </span>` | Separator between the current time and the total duration of media being played
hideVolumeOnTouchDevices | boolean | `true` | Touch devices (specially mobile devices) have different way to handle volume, so no need to display it
enableProgressTooltip | boolean | `true` | Enable/disable tooltip that shows time popup in progress bar
useSmoothHover | boolean | `true` | Enable smooth behavior when hovering progress bar (like YouTube's)
forceLive | boolean | `false` | If set to `true`, the `Live Broadcast` message will be displayed and progress bar will be hidden, no matter if `duration` is a valid number
audioVolume | string | `horizontal` | Position of volume slider on audio element
videoVolume | string | `vertical` | Position of volume slider on video element
usePluginFullScreen | boolean | `true` | Retained for compatibility, but currently not read from `options` and has no effect
useFakeFullscreen | boolean | `false` | Flag to bypass native capabilities on mobile devices and use the fake-fullscreen mode
hideCaptionsButtonWhenEmpty | boolean | `true` | Option to remove the `[cc]` button when no `<track kind="subtitles">` are present
toggleCaptionsButtonWhenOnlyOne | boolean | `false` | If true and we only have one track, change captions to toggle button
defaultTrackLine | number/boolean | `-3` | Default cue line used when a VTT cue has line set to `auto`. Can be set to `false` to disable.
autoplayCaptionLanguage | string | `null` | Automatically turn on subtitles/captions in the corresponding language; overrides the `default` attribute on the track element.
chaptersLanguage | string | `null` | Set the language of the chapters track. If only one chapter track exists it will always be used. If multiple chapter tracks exist the player will try to find one using `chaptersLanguage` or the current player language. If none is found the first one defined will be used for the chapter display.
hideScreenReaderTitle | boolean | `false` | Hide the video player screen reader title so it can be added by the website
tracksText | string | `null` | Accessible title for the Closed Captioning button
chaptersText | string | `null` | Accessible title for the Chapters button
muteText | string | `null` | Accessible title for the Mute button
unmuteText | string | `null` | Accessible title for the Unmute button
allyVolumeControlText | string | `null` | Accessible text for the volume slider. The misspelled option name is part of the public API.
fullscreenText | string | `null` | Accessible title for the Fullscreen button
playText | string | `null` | Accessible title for the Play button
pauseText | string | `null` | Accessible title for the Pause button

`autosizeProgress` was part of older releases but is no longer implemented and should be removed from integrations.


<a id="api"></a>
## API

The standalone `MediaElement` instance is the renderer wrapper returned by its constructor. A `MediaElementPlayer` also exposes the wrapper as `player.media`; methods and properties not listed on the player itself must be used through `player.media`. Some values are renderer-dependent and can be `null` when the selected renderer does not support them.

<a id="properties"></a>
### Properties
Property | Description | Available on | GET | SET
-------- | ----------- | ------------ | --- | ---
autoplay | Set or return whether the media should start playing as soon as it is loaded | `player.media` | X | X
buffered | Return a `TimeRanges`-like object representing buffered media | `player.media` | X |
controls | Set or return whether the underlying element displays native controls | `player.media` | X | X
currentSrc | Return the URL selected by the active renderer | `player.media` | X |
currentTime | Set or return the playback position in seconds | `player`, `player.media` | X | X
defaultPlaybackRate | Set or return the default playback rate | `player.media` | X | X
duration | Return the media length in seconds | `player`, `player.media` | X |
ended | Return whether playback has ended | `player`, `player.media` | X |
error | Return the media error when available | `player.media` | X |
loop | Set or return whether playback should restart after it ends | `player.media` | X | X
muted | Set or return whether the media is muted | `player`, `player.media` | X | X
networkState | Return the network loading state | `player.media` | X |
paused | Return whether playback is paused | `player`, `player.media` | X |
playbackRate | Set or return the current playback rate | `player.media` | X | X
played | Return the played ranges | `player.media` | X |
preload | Set or return the preload hint | `player.media` | X | X
readyState | Return the current ready state | `player`, `player.media` | X |
seekable | Return the seekable ranges when available | `player.media` | X |
seeking | Return whether a seek is in progress | `player.media` | X |
src | Set or return the current source. The wrapper setter accepts a URL, a source object, or an array of source objects. | `player`, `player.media` | X | X
volume | Set or return the volume from `0` to `1` | `player`, `player.media` | X | X
seekUserInteraction | Indicate whether the most recent call to `player.setCurrentTime()` was marked as user-initiated; it is `undefined` until that method is called | `player` | X | X
playUserInteraction | Return whether the last `player.play()` call was marked as user-initiated | `player` | X |
pauseUserInteraction | Return whether the last `player.pause()` call was marked as user-initiated | `player` | X |

The wrapper also exposes the legacy properties `bufferedBytes`, `bufferedTime`, `initialTime`, and `startOffsetTime` for compatibility. They are not consistently implemented by current renderers or part of the modern HTML media API; prefer `buffered`, `seekable`, and `currentTime`.

<a id="methods"></a>
### Methods

Method | Available on | Description
------ | ------------ | -----------
load() | `player`, `player.media` | Reload the active source
play(userInteraction = false) | `player`, `player.media` | Start playback; a renderer may return a promise
pause(userInteraction = false) | `player`, `player.media` | Pause playback
canPlayType(type) | `player`, `player.media` | Ask the active renderer whether it supports a MIME type
remove() | `player` | Destroy the player controls, remove renderer resources, and restore the original node
destroy() | `player.media` | Remove the standalone `MediaElement` wrapper and restore a clone of the original node
setPlayerSize(width, height) | `player` | Set the player dimensions according to the configured `stretching` mode
resetSize() | `player` | Recalculate the player and control dimensions after a short delay
changeSkin(className) | `player` | Replace the generated container's classes with the prefix and supplied skin class
setPoster(url) | `player` | Set the poster image; pass an empty string to clear it
setMuted(muted) | `player`, `player.media` | Mute or unmute the active renderer
setCurrentTime(time, userInteraction) | `player`, `player.media` | Seek to a time in seconds. The optional `userInteraction` argument on `player` records whether the seek came from the user.
getCurrentTime() | `player`, `player.media` | Return the current playback position
getDuration() | `player`, `player.media` | Return the active media duration
setVolume(volume) | `player`, `player.media` | Set volume from `0` to `1`
getVolume() | `player`, `player.media` | Return the current volume
setSrc(src) | `player`, `player.media` | Select a new URL, source object, or source array
getSrc() | `player`, `player.media` | Return the source selected by the active renderer
showControls(doAnimation) / hideControls(doAnimation, forceHide) | `player` | Show or hide the custom controls
enableControls() / disableControls() | `player` | Enable or disable the custom controls
enterFullScreen() / exitFullScreen() | `player` | Enter or exit fullscreen when the `fullscreen` feature is installed
setTrack(trackId) / getTrackById(trackId) | `player` | Select or retrieve a caption/track entry when the `tracks` feature is installed
getChapters() / getSubtitles() | `player` | Return the loaded chapter or subtitle track entries when the `tracks` feature is installed

<a id="events"></a>
### Events

**Media events**

Media events (including `captionschange`) can be listened for on `player.media`.

Event | Action(s) executed when...
----- | -----------
loadstart | The browser begins looking for media data
durationchange | The duration of the media changes
loadedmetadata | Meta data (like dimensions and duration) are loaded
loadeddata | The current frame of the media has loaded
progress | Browser is in the process of getting the media data
canplaythrough | The browser estimates it can play the media to the end without stopping to buffer
canplay | A file is ready to start playing (when it has buffered enough to begin)
suspend | The browser intentionally stops fetching media data
abort | Loading of media data is aborted
error | An error occurs while loading or playing the media
emptied | The media has become empty, such as when its source is reset
stalled | The browser is trying to fetch media data, but data is unexpectedly not arriving
timeupdate | The playing position has changed (like when the user fast forwards to a different point in the media)
seeking | The seeking attribute is set to true indicating that seeking has started
seeked | The seeking attribute is set to false indicating that seeking has ended
play | The media is ready to start playing
playing	| The media actually has started playing
pause | The media is paused either by the user or programmatically
ended | The media has reach the end (a useful event for messages like "thanks for listening")
waiting | Playback has paused temporarily because the next frame is not available
ratechange | The playback rate changes
volumechange | Volume is changed (including setting the volume to "mute")
captionschange | The media has detected that captions have changed

**Player events**

Player control and fullscreen events can be listened for on `player.container`. `rendererready` is dispatched on the original media element or the MediaElement wrapper, depending on the renderer. Initialization events such as `controlsready` and `rendererready` may fire before the player constructor returns, so a listener added afterward may miss them.

Event | Action(s) executed when...
----- | -----------
controlsready | The player controls have been built and are ready (dispatched on the player container)
controlsshown | The player controls are shown (dispatched on the player container)
controlshidden | The player controls are hidden (dispatched on the player container)
enteredfullscreen | The player enters fullscreen mode (dispatched on the player container)
exitedfullscreen | The player exits fullscreen mode (dispatched on the player container)
rendererready | The media renderer is ready (dispatched on the original media element or the MediaElement wrapper, depending on the renderer)

<a id="examples"></a>
### Examples

#### Detect if play/pause event comes from user interaction

```js
mediaElement.addEventListener('play', () => {
	if (player.playUserInteraction) {
		// Example: Send event to WebSocket
	}
});

mediaElement.addEventListener('pause', () => {
	const userInteraction = player.pauseUserInteraction &&
		player.currentTime < player.duration;
	if (userInteraction) {
		// Example: Send event to WebSocket
	}
});
```

________
[Back to Main](../README.md)
