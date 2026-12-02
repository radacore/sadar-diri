<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AccessScope;
use App\Services\AvatarService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AvatarController extends Controller
{
    public function __construct(
        private readonly AvatarService $avatars,
        private readonly AccessScope $scope,
    ) {}

    /**
     * Foto hanya dapat dibuka oleh pemiliknya dan Guru BK yang mendampinginya,
     * lewat URL bertanda tangan.
     */
    public function show(Request $request, User $user)
    {
        $viewer = $request->user();

        $allowed = $viewer && (
            $viewer->id === $user->id
            || ($viewer->isCounselor() && $this->scope->counselorCanAccess($viewer, $user))
        );

        abort_unless($allowed, 403);
        abort_unless($user->avatar_path && $user->avatar_disk, 404);

        try {
            $content = Storage::disk($user->avatar_disk)->get($user->avatar_path);
        } catch (\Throwable $e) {
            report($e);
            abort(404);
        }

        abort_if($content === null, 404);

        return response($content, 200, [
            'Content-Type' => 'image/jpeg',
            'Cache-Control' => 'private, max-age=3600',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'photo' => ['required', 'file', 'max:5120', 'mimes:jpg,jpeg,png', 'dimensions:min_width=128,min_height=128,max_width=6000,max_height=6000'],
        ], [
            'photo.required' => 'Pilih foto terlebih dahulu.',
            'photo.max' => 'Ukuran foto maksimal 5 MB.',
            'photo.mimes' => 'Foto harus berformat JPG atau PNG.',
            'photo.dimensions' => 'Ukuran foto minimal 128×128 piksel dan maksimal 6000 piksel per sisi.',
        ]);

        $user = $request->user();

        try {
            $this->avatars->store($user, $request->file('photo'), $user);
        } catch (\RuntimeException $e) {
            report($e);

            throw ValidationException::withMessages(['photo' => 'Foto tidak dapat diproses. Coba foto lain berformat JPG atau PNG.']);
        }

        return response()->json([
            'success' => true,
            'data' => ['avatar_url' => $user->fresh()->avatar_url],
            'message' => 'Foto profil diperbarui.',
        ]);
    }

    public function destroy(Request $request)
    {
        $this->avatars->remove($request->user(), $request->user());

        return response()->json(['success' => true, 'data' => ['avatar_url' => null], 'message' => 'Foto profil dihapus.']);
    }
}
