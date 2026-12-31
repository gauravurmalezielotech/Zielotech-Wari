<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>

<jsp:include page="/WEB-INF/views/fragments/header.jsp">
	<jsp:param name="pageTitle" value="Add Event" />
</jsp:include>
<jsp:include page="/WEB-INF/views/fragments/topbar.jsp" />
<jsp:include page="/WEB-INF/views/fragments/sidebar-superadmin.jsp">
	<jsp:param name="activeMenu" value="add-event" />
</jsp:include>

<style>
	.ae-hero-banner {
		background:
			radial-gradient(circle at 86% 18%, rgba(129, 140, 248, 0.45) 0%, transparent 46%),
			radial-gradient(circle at 12% 88%, rgba(14, 165, 233, 0.28) 0%, transparent 44%),
			linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 52%, #4f46e5 100%);
		border-radius: 18px;
		padding: 22px 26px;
		color: #ffffff;
		position: relative;
		overflow: hidden;
		box-shadow: 0 16px 34px rgba(30, 58, 138, 0.2);
	}
	.ae-hero-banner::before {
		content: "";
		position: absolute;
		inset: 0;
		background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 20px 20px;
		pointer-events: none;
	}
	.ae-hero-inner { position: relative; z-index: 2; }
	.ae-hero-glass-btn {
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		font-weight: 600;
		font-size: 0.82rem;
		padding: 8px 15px;
		transition: all 0.18s ease;
	}
	.ae-hero-glass-btn:hover { background: rgba(255, 255, 255, 0.26); color: #ffffff; }

	.ae-card {
		border: 1px solid #dbe2ea;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
		background: #ffffff;
	}
	.ae-card-header-grad {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 58%, #4f46e5 100%);
		color: #ffffff;
		padding: 16px 24px;
	}
	.ae-header-icon {
		width: 40px;
		height: 40px;
		border-radius: 11px;
		background: rgba(255, 255, 255, 0.16);
		border: 1px solid rgba(255, 255, 255, 0.28);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		color: #ffffff;
		flex-shrink: 0;
	}
	.ae-card .form-label {
		font-size: 0.78rem;
		font-weight: 700;
		color: #334155;
		margin-bottom: 5px;
	}
	.ae-card .form-control,
	.ae-card .form-select {
		font-size: 0.86rem;
		padding: 9px 12px;
		border-radius: 9px;
		border-color: #cbd5e1;
	}
	.ae-card .form-control:focus,
	.ae-card .form-select:focus {
		border-color: #4f46e5;
		box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
	}
	.ae-submit-btn {
		background: linear-gradient(135deg, #0b1f3a 0%, #1e3a8a 55%, #4f46e5 100%);
		border: none;
		color: #ffffff;
		border-radius: 10px;
		padding: 9px 22px;
		font-weight: 700;
		font-size: 0.86rem;
		box-shadow: 0 8px 18px rgba(30, 58, 138, 0.26);
		transition: all 0.16s ease;
	}
	.ae-submit-btn:hover { color: #ffffff; transform: translateY(-1px); }

	.ae-toast-wrap { position: fixed; bottom: 24px; right: 24px; z-index: 1090; }
	.ae-toast-pill {
		background: linear-gradient(135deg, #0b1f3a, #1e3a8a);
		color: #ffffff;
		padding: 10px 16px;
		border-radius: 10px;
		font-size: 0.83rem;
		font-weight: 600;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.3);
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
</style>

<div class="page-wrapper">
	<div class="content">

		<!-- Hero Banner -->
		<div class="ae-hero-banner mb-4">
			<div class="ae-hero-inner d-flex align-items-center justify-content-between flex-wrap gap-3">
				<div>
					<h4 class="text-white fw-bold mb-1">Add New Event</h4>
					<p class="mb-0 small" style="color: #dbeafe;">
						Register a master event to configure covered Maharashtra districts, authorities, projects, and routes
					</p>
				</div>
				<a href="/superadmin/events" class="btn ae-hero-glass-btn d-inline-flex align-items-center gap-1">
					<i class="ti ti-list-details fs-15"></i><span>View Event Details</span>
				</a>
			</div>
		</div>

		<!-- Success Banner (Appears after saving) -->
		<div class="alert alert-success d-none align-items-center justify-content-between flex-wrap gap-2 mb-4" id="aeSuccessBanner" style="border-radius: 12px;">
			<div class="d-flex align-items-center gap-2">
				<i class="ti ti-circle-check fs-20"></i>
				<span id="aeSuccessText" class="fw-semibold">Event created successfully.</span>
			</div>
			<div class="d-flex align-items-center gap-2">
				<a href="/superadmin/events" class="btn btn-sm btn-success" id="aeGoDetailsBtn">Open Event Workspace</a>
				<a href="/superadmin/events" class="btn btn-sm btn-outline-success">All Events</a>
			</div>
		</div>

		<!-- Inline Add Event Form Card -->
		<div class="ae-card">
			<div class="ae-card-header-grad d-flex align-items-center gap-3">
				<span class="ae-header-icon"><i class="ti ti-calendar-plus"></i></span>
				<div>
					<h5 class="text-white fw-bold mb-0" style="font-size: 1rem;">Event Information</h5>
					<p class="mb-0" style="font-size: 0.75rem; color: #dbeafe;">Enter event name, unique code, coordinator details, and status</p>
				</div>
			</div>

			<div class="p-4">
				<form id="addEventForm" novalidate>
					<div class="row g-3">
						<div class="col-md-8">
							<label class="form-label" for="addEventName">Event Name <span class="text-danger">*</span></label>
							<input type="text" id="addEventName" class="form-control" placeholder="e.g. Nirmal Wari 2027" required>
							<div class="invalid-feedback" id="addEventNameError">Event Name is required (min 3 characters).</div>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="addEventCode">Event Code <span class="text-danger">*</span></label>
							<input type="text" id="addEventCode" class="form-control text-uppercase" placeholder="EVT-2027-001" required>
							<div class="invalid-feedback" id="addEventCodeError">Event Code is required.</div>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="addEventStatus">Status <span class="text-danger">*</span></label>
							<select id="addEventStatus" class="form-select" required>
								<option value="Upcoming" selected>Upcoming</option>
								<option value="Active">Active</option>
								<option value="Inactive">Inactive</option>
								<option value="Completed">Completed</option>
								<option value="Cancelled">Cancelled</option>
							</select>
						</div>

						<div class="col-md-4">
							<label class="form-label" for="addCoordinator">Event Coordinator <span class="text-muted fw-normal">(Optional)</span></label>
							<input type="text" id="addCoordinator" class="form-control" placeholder="e.g. Sachin Bhuse">
						</div>

						<div class="col-md-4">
							<label class="form-label" for="addContactNo">Coordinator Contact No <span class="text-muted fw-normal">(Optional)</span></label>
							<input type="tel" id="addContactNo" class="form-control" placeholder="9876543210" maxlength="15">
							<div class="invalid-feedback" id="addContactNoError">Enter a valid 10-digit mobile number.</div>
						</div>

						<div class="col-12">
							<label class="form-label" for="addDescription">Description / Notes <span class="text-muted fw-normal">(Optional)</span></label>
							<textarea id="addDescription" class="form-control" rows="3" placeholder="Brief summary of event scope, expected coverage, or instructions..."></textarea>
						</div>

						<div class="col-12 d-flex align-items-center gap-2 pt-2">
							<button type="submit" class="btn ae-submit-btn d-inline-flex align-items-center gap-1" id="aeSaveBtn">
								<i class="ti ti-check fs-16"></i><span>Save Event</span>
							</button>
							<button type="button" class="btn btn-light border px-3" id="aeResetBtn">Reset</button>
							<a href="/superadmin/events" class="btn btn-light border px-3 ms-auto">Back to Event Details</a>
						</div>
					</div>
				</form>
			</div>
		</div>

	</div>

	<div class="ae-toast-wrap d-none" id="aeToastWrap">
		<div class="ae-toast-pill">
			<i class="ti ti-circle-check text-success fs-16"></i>
			<span id="aeToastMsg">Event saved</span>
		</div>
	</div>

	<script src="/js/superadmin/add-event.js?v=1" defer></script>

<jsp:include page="/WEB-INF/views/fragments/footer.jsp" />
