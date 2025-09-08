<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FormSubmission;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class FormSubmissionController extends Controller
{
    /**
     * Display a listing of the form submissions.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = FormSubmission::query();

        // Filter by user if not admin
        if (!Auth::user()->hasRole('admin')) {
            $query->forUser(Auth::id());
        }

        // Apply filters
        if ($request->has('service_id')) {
            $query->forService($request->service_id);
        }

        if ($request->has('status')) {
            $query->withStatus($request->status);
        }

        if ($request->has('user_id')) {
            $query->forUser($request->user_id);
        }

        // Search by service name or user name
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('service_name', 'like', "%{$search}%")
                  ->orWhere('user_name', 'like', "%{$search}%");
            });
        }

        $submissions = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $submissions
        ]);
    }

    /**
     * Store a newly created form submission in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => 'required|string',
            'service_name' => 'required|string',
            'form_data' => 'required|array',
            'user_id' => 'required|string',
            'user_name' => 'required|string',
        ]);

        $submission = FormSubmission::create(array_merge($validated, [
            'status' => 'submitted',
        ]));

        return response()->json([
            'success' => true,
            'message' => 'Form submission created successfully',
            'data' => $submission
        ], 201);
    }

    /**
     * Display the specified form submission.
     *
     * @param  \App\Models\FormSubmission  $formSubmission
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(FormSubmission $formSubmission): JsonResponse
    {
        // Check if user can view this submission
        if (!Auth::user()->hasRole('admin') && $formSubmission->user_id !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $formSubmission
        ]);
    }

    /**
     * Update the specified form submission in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\FormSubmission  $formSubmission
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, FormSubmission $formSubmission): JsonResponse
    {
        // Only admins can update submissions
        if (!Auth::user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validated = $request->validate([
            'status' => 'sometimes|string|in:submitted,in_review,approved,rejected,completed',
            'notes' => 'nullable|string',
        ]);

        $formSubmission->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Form submission updated successfully',
            'data' => $formSubmission
        ]);
    }

    /**
     * Remove the specified form submission from storage.
     *
     * @param  \App\Models\FormSubmission  $formSubmission
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(FormSubmission $formSubmission): JsonResponse
    {
        // Only admins can delete submissions
        if (!Auth::user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $formSubmission->delete();

        return response()->json([
            'success' => true,
            'message' => 'Form submission deleted successfully'
        ]);
    }

    /**
     * Get form submissions for the authenticated user.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function mySubmissions(Request $request): JsonResponse
    {
        $submissions = FormSubmission::forUser(Auth::id())
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $submissions
        ]);
    }
}