# Testing Functionalities in Mockup Mode

As this is a frontend mockup built with Vite and React without a backend, we perform manual validation of functionalities. Below are the test scenarios to verify that all requirements have been met.

## Test Cases

### 1. Action Center: "Restock Part" Integration
**Objective:** Verify that clicking "Review" on a "Restock part" action item navigates to the Inventory page with the specific part filtered.
**Steps:**
1. Navigate to the **Action Center**.
2. Locate an action item with the type "Restock part" (e.g., related to "Brake Wear Indicator low stock").
3. Click the **Review** button for that item.
4. **Expected Result:** The application navigates to `/inventory?search=Brake%20Wear%20Indicator`.
5. **Expected Result:** The Inventory page loads and its "Part Name" filter is pre-filled with "Brake Wear Indicator", showing only that specific part.

### 2. Action Center: "Provide Part ETA Passed" Integration
**Objective:** Verify that clicking "Review" on a "Provide part ETA passed" action item navigates to the Customer Materials page with the specific part filtered.
**Steps:**
1. Navigate to the **Action Center**.
2. Locate an action item with the type "Provide part ETA passed".
3. Click the **Review** button for that item.
4. **Expected Result:** The application navigates to `/customer-materials?search=...`.
5. **Expected Result:** The Customer Material Responsibility page loads and its "Part Name" filter is pre-filled, showing only that specific part.

### 3. Non-Routines Page: Status Toggle and Visibility
**Objective:** Verify that all Non-Routine records across all statuses are visible when the "Show Pending Approvals Only" toggle is disabled.
**Steps:**
1. Navigate to the **Non-Routines** page.
2. Note the total number of records and the statuses shown when the toggle is **ON** (default state). It should primarily show 'Pending' records.
3. Switch the "Show Pending Approvals Only" toggle to **OFF**.
4. **Expected Result:** The list updates to show all Non-Routine records, including those with statuses 'Approved', 'Rejected', and 'Not Required'.
5. **Expected Result:** Records with 'Not Required' status are explicitly visible in the list.

### 4. Non-Routine Detail: Unique Descriptions and Dynamic Content
**Objective:** Verify that each Non-Routine has a uniquely identifiable description and that the detail page displays contextually accurate information (images, parts) based on that description.
**Steps:**
1. Navigate to the **Non-Routines** page (toggle OFF).
2. Click **Details** on multiple different Non-Routine records.
3. **Expected Result:** Each Non-Routine has a strictly unique description (e.g., "Skin Corrosion at Section 1A", "Wiring Damage at Section 2B").
4. **Expected Result:** On the detail page, the attached image correctly corresponds to the issue type (e.g., a crack inspection image for "Skin Corrosion", a wiring photo for "Wiring Damage").
5. **Expected Result:** The image caption/filename correctly matches the issue (e.g., "IMG_INSP_0924.jpg").

### 5. Contract Exceedance Display
**Objective:** Verify that when a Non-Routine exceeds its allocated cap at the Non-Routine level, the exceedance is clearly shown.
**Steps:**
1. Navigate to the detail page of a Non-Routine marked as "Quantity Cap Exceeded" under the "Mixed Coverage" contract line.
2. Check the **Contract Summary** section.
3. **Expected Result:** The "Quantity Cap Exceedance" field displays a red value indicating the number of hours exceeded over the cap.
4. Navigate to a Non-Routine marked as "Material Cap Exceedance".
5. **Expected Result:** The "Price Cap Exceedance" field displays a red value indicating the amount (in JPY) exceeded.