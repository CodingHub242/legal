<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileController extends Controller
{
    /**
     * Display a listing of the files.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = File::query();

        // Filter by user if not admin
        if (!$request->user()->isAdmin()) {
            $query->forUser($request->user()->id);
        }

        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $files = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $files
        ]);
    }

    /**
     * Store a newly created file in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file' => 'required|file|max:10240', // 10MB max
            'notes' => 'nullable|string',
        ]);

        $uploadedFile = $request->file('file');
        
        // Generate a unique name for the file
        $fileName = Str::random(40) . '.' . $uploadedFile->getClientOriginalExtension();
        $originalName = $uploadedFile->getClientOriginalName();
        
        // Store the file
        $path = $uploadedFile->storeAs('uploads', $fileName, 'public');
        
        // Create file record
        $file = File::create([
            'name' => $fileName,
            'original_name' => $originalName,
            'path' => $path,
            'mime_type' => $uploadedFile->getMimeType(),
            'size' => $uploadedFile->getSize(),
            'user_id' => $request->user()->id,
            'status' => 'active',
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'File uploaded successfully',
            'data' => $file
        ], 201);
    }

    /**
     * Display the specified file.
     *
     * @param  \App\Models\File  $file
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(File $file): JsonResponse
    {
        // Check if user can view this file
        if (!auth()->user()->isAdmin() && $file->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $file
        ]);
    }

    /**
     * Update the specified file in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\File  $file
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, File $file): JsonResponse
    {
        // Only admins and file owners can update files
        if (!auth()->user()->isAdmin() && $file->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validated = $request->validate([
            'notes' => 'nullable|string',
            'status' => 'sometimes|string|in:active,inactive,deleted',
        ]);

        $file->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'File updated successfully',
            'data' => $file
        ]);
    }

    /**
     * Remove the specified file from storage.
     *
     * @param  \App\Models\File  $file
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(File $file): JsonResponse
    {
        // Only admins and file owners can delete files
        if (!auth()->user()->isAdmin() && $file->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        // Delete the file from storage
        Storage::disk('public')->delete($file->path);
        
        // Delete the file record
        $file->delete();

        return response()->json([
            'success' => true,
            'message' => 'File deleted successfully'
        ]);
    }

    /**
     * Download the specified file.
     *
     * @param  \App\Models\File  $file
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function download(File $file)
    {
        // Check if user can download this file
        if (!auth()->user()->isAdmin() && $file->user_id !== auth()->id() && $file->status !== 'active') {
            abort(403, 'Unauthorized');
        }

        // Check if file exists
        if (!Storage::disk('public')->exists($file->path)) {
            abort(404, 'File not found');
        }

        return response()->download(
            Storage::disk('public')->path($file->path),
            $file->original_name
        );
    }
}