export function extractYouTubeVideoId(url: string): string | null {
	const regExp =
		/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
	const match = url.match(regExp);
	if (match && match[2].length === 11) {
		return match[2];
	}
	return null;
}

export function formatMilliseconds(milliseconds: number): string {
	const minutes = Math.floor(milliseconds / 60000);
	const seconds = Math.floor((milliseconds % 60000) / 1000);
	const ms = Math.floor((milliseconds % 1000) / 10);

	return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms
		.toString()
		.padStart(2, '0')}`;
}
