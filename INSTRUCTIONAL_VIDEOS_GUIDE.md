
# Instructional Videos Guide

## Where to Upload Instructional Videos

You have several options for uploading and hosting instructional videos for your workout exercises:

### Option 1: Use a Video Hosting Service (Recommended)

1. **YouTube** (Free, Unlimited Storage)
   - Upload your videos to YouTube (can be unlisted if you don't want them public)
   - Get the video URL
   - Update the `animation_url` field in `data/exercises.ts` with the YouTube URL
   - Example: `animation_url: 'https://www.youtube.com/watch?v=VIDEO_ID'`

2. **Vimeo** (Free tier available)
   - Upload videos to Vimeo
   - Get the video URL
   - Update the `animation_url` field in `data/exercises.ts`
   - Example: `animation_url: 'https://vimeo.com/VIDEO_ID'`

3. **Cloudinary** (Free tier: 25GB storage, 25GB bandwidth/month)
   - Sign up at https://cloudinary.com
   - Upload videos to your Cloudinary account
   - Get the video URL
   - Update the `animation_url` field in `data/exercises.ts`
   - Example: `animation_url: 'https://res.cloudinary.com/YOUR_CLOUD_NAME/video/upload/v1234567890/exercise_video.mp4'`

### Option 2: Use Supabase Storage (If Supabase is enabled)

If you have Supabase enabled in your app:

1. Go to your Supabase project dashboard
2. Navigate to Storage
3. Create a bucket called `exercise-videos` (make it public)
4. Upload your videos to this bucket
5. Get the public URL for each video
6. Update the `animation_url` field in `data/exercises.ts`
7. Example: `animation_url: 'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/exercise-videos/bench_press.mp4'`

### Option 3: Use a CDN Service

1. **AWS S3 + CloudFront**
   - Upload videos to S3
   - Set up CloudFront distribution
   - Use CloudFront URLs in your app

2. **Google Cloud Storage**
   - Upload videos to GCS
   - Make them publicly accessible
   - Use the public URLs

## How to Update Exercise Data

Once you have your video URLs, update the exercises in `data/exercises.ts`:

```typescript
{
  id: 'ex_barbell_bench',
  name: 'Converging Chest Press',
  primary_muscle_group: 'Chest',
  primaryMuscles: ['Chest', 'Shoulders', 'Triceps'],
  default_sets: 5,
  default_reps: '5',
  style_tag: 'compound',
  animation_type: 'video', // Change to 'video' if using video
  animation_url: 'YOUR_VIDEO_URL_HERE', // Add your video URL
  notes: 'Keep your feet flat on the ground and maintain a slight arch in your lower back.',
},
```

## Video Format Recommendations

- **Format**: MP4 (H.264 codec)
- **Resolution**: 720p or 1080p
- **Duration**: 10-30 seconds (short loops work best)
- **File Size**: Keep under 10MB per video for faster loading
- **Aspect Ratio**: 16:9 or 1:1 (square)

## Best Practices

1. **Consistent Naming**: Use a consistent naming convention for your videos
   - Example: `exercise_name_angle.mp4` (e.g., `bench_press_side.mp4`)

2. **Multiple Angles**: Consider uploading multiple angles for complex exercises
   - Side view
   - Front view
   - Close-up of form

3. **Compression**: Compress videos before uploading to reduce file size
   - Use tools like HandBrake or FFmpeg

4. **Thumbnails**: Create custom thumbnails for better user experience

5. **Captions**: Add captions or text overlays to highlight key form points

## Example Implementation

Here's an example of how to add videos to multiple exercises:

```typescript
// In data/exercises.ts

export const exercises: ExerciseTemplate[] = [
  {
    id: 'ex_barbell_bench',
    name: 'Converging Chest Press',
    primary_muscle_group: 'Chest',
    animation_type: 'video',
    animation_url: 'https://your-cdn.com/videos/bench_press.mp4',
    notes: 'Keep your feet flat on the ground...',
  },
  {
    id: 'ex_back_squat',
    name: 'Back Squat',
    primary_muscle_group: 'Quads',
    animation_type: 'video',
    animation_url: 'https://your-cdn.com/videos/back_squat.mp4',
    notes: 'Squat down until your thighs are parallel...',
  },
  // ... more exercises
];
```

## Testing

After adding video URLs:

1. Navigate to the workout detail screen
2. Expand an exercise card
3. The video should display in the "Exercise Animation" section
4. Test on both iOS and Android devices
5. Check loading times and playback quality

## Troubleshooting

- **Video not loading**: Check if the URL is publicly accessible
- **Slow loading**: Compress the video or use a CDN
- **Format issues**: Ensure the video is in MP4 format with H.264 codec
- **CORS errors**: Make sure your video hosting service allows cross-origin requests

## Need Help?

If you need assistance with video hosting or implementation, please reach out with specific questions about:
- Which hosting service to use
- How to compress videos
- How to implement video playback features
- Any technical issues you encounter
