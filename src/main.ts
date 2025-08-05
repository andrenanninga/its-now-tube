
import { videos as database } from "./macros" with { type: "macro" };

const videos: Array<{
	"id": number,
	"time": string
	"video_id": string
	"start_timestamp": number,
	"end_timestamp": number
}> = Array.from(database)

function assertIsHTMLElement(el: unknown): asserts el is HTMLElement {
	if (!(el instanceof HTMLElement)) {
		throw new Error('Expected an HTMLElement');
	}
}

function onAnimationEnd(event: AnimationEvent) {
	assertIsHTMLElement(event.target)

	const upcoming = parseInt(event.target.dataset.upcoming ?? '0')
	const wrap = parseInt(event.target.dataset.wrap ?? '10')
	event.target.dataset.current = `${upcoming}`
	event.target.dataset.next = `${(upcoming + 1) % wrap}`
}

function updateCylinder(cylinder: HTMLElement, value: number) {
	if (cylinder.dataset.current !== value.toString()) {
		cylinder.dataset.upcoming = `${value}`

		cylinder.style.animation = ''
		void cylinder.offsetWidth;
		cylinder.style.animation = 'advance 300ms ease-in-out'
	}
}

function safeSelector(selector: string) {
	const element = document.querySelector(selector)

	assertIsHTMLElement(element)

	return element
}

const cylinderHoursTens = safeSelector('[data-digit="hours-tens"]');
const cylinderHoursOnes = safeSelector('[data-digit="hours-ones"]');
const cylinderMinutesTens = safeSelector('[data-digit="minutes-tens"]');
const cylinderMinutesOnes = safeSelector('[data-digit="minutes-ones"]');
const cylinderSecondsTens = safeSelector('[data-digit="seconds-tens"]');
const cylinderSecondsOnes = safeSelector('[data-digit="seconds-ones"]');

cylinderHoursTens.addEventListener('animationend', onAnimationEnd)
cylinderHoursOnes.addEventListener('animationend', onAnimationEnd)
cylinderMinutesTens.addEventListener('animationend', onAnimationEnd)
cylinderMinutesOnes.addEventListener('animationend', onAnimationEnd)
cylinderSecondsTens.addEventListener('animationend', onAnimationEnd)
cylinderSecondsOnes.addEventListener('animationend', onAnimationEnd)

let previous = Math.floor(Date.now() / 1000) - 1
let now = Math.floor(Date.now() / 1000)
let total = 0

function animate() {
	now = Math.floor(Date.now() / 1000)

	if (now > previous) {
		total += now - previous
		previous = now

		console.log(total)

		const seconds = total % 10
		const minutes = Math.floor(total / 10)
		const hours = 0

		const time = new Date()
		time.setSeconds(seconds)
		time.setMinutes(minutes)
		time.setHours(hours)

		updateCylinder(cylinderHoursTens, Math.floor(hours / 10));
		updateCylinder(cylinderHoursOnes, hours % 10);
		updateCylinder(cylinderMinutesTens, Math.floor(minutes / 10));
		updateCylinder(cylinderMinutesOnes, minutes % 10);
		updateCylinder(cylinderSecondsTens, Math.floor(seconds / 10));
		updateCylinder(cylinderSecondsOnes, seconds % 10);

		if (seconds === 0) {
			startVideo(time)
		}
	}

	requestAnimationFrame(animate)
}

animate()

function startVideo(time: Date) {
	const minutes = time.getMinutes()
	const hours = time.getHours()
	const timestamp = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`

	console.log('get video at', timestamp)

	const video = videos.find(video => video.time === timestamp)
	console.log(video, player)

	if (video) {
		player.loadVideoById({
			videoId: video.video_id,
			startSeconds: video.start_timestamp / 1000,
			endSeconds: video.start_timestamp / 1000 + 55000
		})
		player.playVideoAt(video.start_timestamp)
	}
}


let player: YT.Player;

// @ts-ignore
globalThis.onYouTubeIframeAPIReady = function onYouTubeIframeAPIReady() {
	console.log('iframe ready')

	player = new YT.Player('player', {
		height: '390',
		width: '640',
		playerVars: {
			controls: 0,
			enablejsapi: 1,
			fs: 0,
			iv_load_policy: 3,
			modestbranding: 1,
			playsinline: 1,
			rel: 0,
			showinfo: 0,
		},
		events: {
			onReady: () => {
				startVideo(new Date())
			}
		}
	});

	console.log(player)


}

