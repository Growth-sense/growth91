<?php
defined('BASEPATH') or exit('No direct script access allowed');


class Investor extends CI_Controller
{

	public function __construct()
	{
		parent::__construct();
		$this->load->model(['InvestorModel']);
	}
	// This functuion is for Generating OTP on Server (Dhaval)
	public function GenerateOTP($n)
	{
		$generator = "135792468";
		$result = "";
		for ($i = 1; $i <= $n; $i++) {
			$result .= substr($generator, (rand() % (strlen($generator))), 1);
		}
		//$result = "1234";
		return $result;
	}
	// register as new investor
	public function register()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$first_name = $formdata['first_name'];
			$middle_name = $formdata['middle_name'];
			$last_name = $formdata['last_name'];
			$email = $formdata['email'];
			$typeofmember = $formdata['nationality'];
			$refferal_code = $formdata['refferal_code'];
			$is_refferal_code_matched = $formdata['is_refferal_code_matched'];
			$international_contact = $formdata['phone1'];
			$contact = $formdata['phone'];
			$country_code = $formdata['country_code'];

			$end_date = date('Y-m-d H-i a', strtotime('+1 years'));
			$post_data = [
				'first_name' => $first_name,
				'middle_name' => $middle_name,
				'last_name' => $last_name,
				'email' => $email,
				// 'nationality' => $typeofmember=='1' ? 'Indian Resident' :'Non Resident',
				'nationality' => $typeofmember,
				'user_type' => 'investor',
				'mobile' => $contact,
				'international_contact' => $international_contact,
				'membership_start_date' => date('Y-m-d H-i a'),
				'membership_end_date' => $end_date,
				'membership_duration' => '1',
				'membership_type' => 'regular',
				'user_registered_dt' => date('Y-m-d'),
				'country_code' => $country_code,
				//'email_otp' => $this->GenerateOTP(6);
				//'mobile_otp' => $this->GenerateOTP(6);
			];
			$sql = "SELECT membership_payment_status,investor_id,membership_type FROM `users` WHERE email='$email'";
			$query = $this->db->query($sql);
			$result = $query->result();
			$num_rows = $query->num_rows();
			if (intval($num_rows) > 0) {
				if ($result[0]->membership_type == 'premium' && ($result[0]->membership_payment_status == 'FAILED' || $result[0]->membership_payment_status == '')) {
					$id = $result[0]->investor_id;
					$this->db->where('investor_id', $id);
					$resp = $this->db->update('users', $post_data);
					if ($resp) {
						$response = [
							'status' => '1',
							'message' => 'Registration is completed successfully.',
							'data' => $id,
						];
					} else {
						$response = [
							'status' => '0',
							'message' => 'Email already used by someone else.'
						];
					}
				} else {
					$response = [
						'status' => '0',
						'message' => 'Email already used by someone else.'
					];
				}
			} else {
				// $id = $this->InvestorModel->register($post_data);
				$this->db->insert('users', $post_data);
				$id = $this->db->insert_id();
				if ($id) {
					sendRegistrationEmail($post_data['first_name'], $post_data['last_name'], $post_data['nationality'], $post_data['country_code'] . "-" . $post_data['mobile'], $post_data['email'], "Investor");
					// check in invitation id os present or not 
					$sql2 = "SELECT * FROM `private_deal_invities` WHERE email='$email'";
					$query2 = $this->db->query($sql2);
					$num_rows = $query2->num_rows();
					if (intval($num_rows) > 0) {
						$sql3 = "UPDATE `private_deal_invities` SET investor_id='$id' WHERE email='$email'";
						$this->db->query($sql3);
					}
					if ($is_refferal_code_matched == true) {
						$data2 = [
							'referred_by' => $refferal_code,
							'referral_code' => $formdata['reffered_code2'] . '0' . $id,
						];
						$this->db->where('investor_id', $id);
						$this->db->update('users', $data2);
					} else {
						$data2 = [
							'referral_code' => $formdata['reffered_code2'] . '0' . $id,
						];
						$this->db->where('investor_id', $id);
						$this->db->update('users', $data2);
					}
					$response = [
						'status' => '1',
						'message' => 'Registration is done successfully.',
						'data' => $id,
					];
				} else {
					$response = [
						'status' => '0',
						'message' => 'Please try again!'
					];
				}
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}



	public function addInvestor()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$group_id = $formdata['group_id'];
			$first_name = $formdata['first_name'];
			$middle_name = $formdata['middle_name'];
			$last_name = $formdata['last_name'];
			$email = $formdata['email'];
			$typeofmember = $formdata['nationality'];
			$refferal_code = $formdata['refferal_code'];
			$is_refferal_code_matched = $formdata['is_refferal_code_matched'];
			$international_contact = $formdata['phone1'];
			$contact = $formdata['phone'];
			$country_code = $formdata['country_code'];

			$end_date = date('Y-m-d H-i a', strtotime('+1 years'));
			$post_data = [
				'first_name' => $first_name,
				'middle_name' => $middle_name,
				'last_name' => $last_name,
				'email' => $email,
				// 'nationality' => $typeofmember=='1' ? 'Indian Resident' :'Non Resident',
				'nationality' => $typeofmember,
				'user_type' => 'investor',
				'mobile' => $contact,
				'international_contact' => $international_contact,
				'membership_start_date' => date('Y-m-d H-i a'),
				'membership_end_date' => $end_date,
				'membership_duration' => '1',
				'membership_type' => 'regular',
				'user_registered_dt' => date('Y-m-d'),
				'country_code' => $country_code,
				//'email_otp' => $this->GenerateOTP(6);
				//'mobile_otp' => $this->GenerateOTP(6);
			];
			$sql = "SELECT membership_payment_status,investor_id,membership_type FROM `users` WHERE email='$email'";
			$query = $this->db->query($sql);
			$result = $query->result();
			$num_rows = $query->num_rows();
			if (intval($num_rows) > 0) {
				if ($result[0]->membership_type == 'premium' && ($result[0]->membership_payment_status == 'FAILED' || $result[0]->membership_payment_status == '')) {
					$id = $result[0]->investor_id;
					$this->db->where('investor_id', $id);
					$resp = $this->db->update('users', $post_data);
					if ($resp) {
						$response = [
							'status' => '1',
							'message' => 'Registration is completed successfully.',
							'data' => $id,
						];
					} else {
						$response = [
							'status' => '0',
							'message' => 'Email already used by someone else.'
						];
					}
				} else {
					$response = [
						'status' => '0',
						'message' => 'Email already used by someone else.'
					];
				}
			} else {
				// $id = $this->InvestorModel->register($post_data);
				$this->db->insert('users', $post_data);
				$id = $this->db->insert_id();
				if ($id) {
					sendRegistrationEmail($post_data['first_name'], $post_data['last_name'], $post_data['nationality'], $post_data['country_code'] . "-" . $post_data['mobile'], $post_data['email'], "Investor");
					// check in invitation id os present or not 
					$sql2 = "SELECT * FROM `private_deal_invities` WHERE email='$email'";
					$query2 = $this->db->query($sql2);
					$num_rows = $query2->num_rows();
					if (intval($num_rows) > 0) {
						$sql3 = "UPDATE `private_deal_invities` SET investor_id='$id' WHERE email='$email'";
						$this->db->query($sql3);
					}
					if ($is_refferal_code_matched == true) {
						$data2 = [
							'referred_by' => $refferal_code,
							'referral_code' => $formdata['reffered_code2'] . '0' . $id,
						];
						$this->db->where('investor_id', $id);
						$this->db->update('users', $data2);
					} else {
						$data2 = [
							'referral_code' => $formdata['reffered_code2'] . '0' . $id,
						];
						$this->db->where('investor_id', $id);
						$this->db->update('users', $data2);
					}
					$response = [
						'status' => '1',
						'message' => 'Registration is done successfully.',
						'data' => $id,
					];
				} else {
					$response = [
						'status' => '0',
						'message' => 'Please try again!'
					];
				}
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}


	public function addInvestorViaFamily()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {


			$first_name = $formdata['first_name'];
			$middle_name = $formdata['middle_name'];
			$last_name = $formdata['last_name'];
			$email = $formdata['email'];

			// check if user exist with this email if yes pass the user id 
			$sql = "SELECT * FROM `users` WHERE email='$email'";
			$query = $this->db->query($sql);
			$result = $query->result();
			$num_rows = $query->num_rows();
			if (intval($num_rows) > 0) {
				$id = $result[0]->investor_id;
				$response = [
					'status' => '1',
					'message' => 'User already exist.',
					'data' => $id,
				];
			} else {
				$post_data = [
					'first_name' => $first_name,
					'middle_name' => $middle_name,
					'last_name' => $last_name,
					'email' => $email,
					'user_type' => 'investor',
					'user_registered_dt' => date('Y-m-d'),
				];
				$this->db->insert('users', $post_data);
				$id = $this->db->insert_id();
				if ($id) {
					sendRegistrationEmail($post_data['first_name'], $post_data['last_name'], "", "", $post_data['email'], "Investor");
					$response = [
						'status' => '1',
						'message' => 'Registration is done successfully.',
						'data' => $id,
					];
				} else {
					$response = [
						'status' => '0',
						'message' => 'Please try again!'
					];
				}
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}



	//addInvestorViaFamilyWithoutEmail
	public function addInvestorViaFamilyWithoutEmail()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {

			$first_name = $formdata['first_name'];
			$middle_name = $formdata['middle_name'];
			$last_name = $formdata['last_name'];
			$group_id = $formdata['groupID'];
			$user_id = $formdata['userID'];
			$pan = $formdata['pan'];
			$legalname = $formdata['legalname'];
			$type = $formdata['type'];
			$reference_id = $formdata['reference_id'];
			
			$post_data = [
				'first_name' => $first_name,
				'middle_name' => $middle_name,
				'last_name' => $last_name,
				'user_type' => 'investor',
				'user_registered_dt' => date('Y-m-d'),
				'groupID' => $group_id,
				'panno' => $pan,
				'legal_name' => $legalname,
			];

			// Check if there is already a user registered with given Pan
			// If registered return error
			// Else add the user

			$sql0 = "SELECT * FROM `users` WHERE panno='$pan'";
			$query0 = $this->db->query($sql0);
			$num_rows = $query0->num_rows();
			if (intval($num_rows) > 0) {
				// There is already a user with same PAN Number fail the request
				$response = [
					'status' => '0',
					'message' => 'User already exist with given PAN number.'
				];
			} else {
				$this->db->insert('users', $post_data);
				$id = $this->db->insert_id();

				$kyc_post_data = [
					'user_id' => $id,
					'pan' => $pan,
					'reference_id' => $reference_id,
					'registered_name' => $legalname,
					'type' => $type,
					'valid' => 1
				];

				$this->db->insert('user_pan_details', $kyc_post_data);


				$temp_email = 'temp' . $id . '@growth91.com';
				$temp_mobile = '0000000000' . $id;
				// 				// After registering the user, insert into the group_invite table
				$group_invite_data = [
					'invite_email' => $temp_email,
					'invite_mobile' => $temp_mobile,
					'member_id' => $id,
					'userID' => $user_id,          // Use the newly created user_id
					'groupID' => $group_id,   // Use the group_id from the request
					'invite_sent' => date('Y-m-d H:i:s'), // Add the invitation timestamp
					'invite_status' => 'Accepted'
				];

				// Insert into group_invite table
				$this->db->insert('group_invites', $group_invite_data);

				// if ($id) {



				$response = [
					'status' => '1',
					'message' => 'Registration is done successfully.',
					'data' => $id,
				];

			}


			// } else {
			// $response = [
			// 	'status' => '0',
			// 	'message' => 'Please try again!'
			// ];
			// }
		}
		else{
			$response = [
				'status' => '0',
				'message' => 'Something went wrong. Please try again.'
			];
		}

		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}


	// public function addInvestorViaFamilyWithoutEmail()
	// {
	// 	// header("Access-Control-Allow-Origin: *");
	// 	header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
	// 	// header("Access-Control-Allow-Origin: *");
	// 	header("Access-Control-Allow-Headers: access");
	// 	header("Content-Type: application/json; charset=UTF-8");
	// 	header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

	// 	// Get the form data (assuming this is a POST request with JSON body)
	// 	$formdata = json_decode(file_get_contents('php://input'), true);

	// 	if (!empty($formdata)) {

	// 		$response = [
	// 			'status' => '1',
	// 			'message' => 'User already exists.',
	// 			'data' => $formdata,
	// 		];

	// 			// Send the response back as JSON
	// 	$this->output
	// 	->set_content_type('application/json')
	// 	->set_output(json_encode($response));

	// 	exit;

	// 		// Extract necessary fields from the form data
	// 		$first_name = $formdata['first_name'];
	// 		$middle_name = $formdata['middle_name'];
	// 		$last_name = $formdata['last_name'];
	// 		$group_id = $formdata['group_id'];  // Assuming group_id is provided in the request
	// 		$user_id = $formdata['user_id'];    // Assuming user_id is provided in the request


	// 			// If user does not exist, create a new user
	// 			$post_data = [
	// 				'first_name' => $first_name,
	// 				'middle_name' => $middle_name,
	// 				'last_name' => $last_name,
	// 				'user_type' => 'nvestor',
	// 				'user_registered_dt' => date('Y-m-d'),
	// 			];
	// 			$this->db->insert('users', $post_data);
	// 			$id = $this->db->insert_id();

	// 			if ($id) {
	// 				// After registering the user, insert into the group_invite table
	// 				$group_invite_data = [
	// 					'member_id' => $id,
	// 					'user_id' => $user_id,          // Use the newly created user_id
	// 					'group_id' => $group_id,   // Use the group_id from the request
	// 					'invited_at' => date('Y-m-d H:i:s'), // Add the invitation timestamp
	// 				];

	// 				// Insert into group_invite table
	// 				$this->db->insert('group_invite', $group_invite_data);

	// 				// Prepare response for successful registration and group invite
	// 				$response = [
	// 					'status' => '1',
	// 					'message' => 'Registration is done successfully and user is invited to the group.',
	// 					'data' => $id,
	// 				];
	// 			} else {
	// 				// If registration failed
	// 				$response = [
	// 					'status' => '0',
	// 					'message' => 'Please try again!',
	// 				];
	// 			}

	// 	} else {
	// 		// If form data is empty
	// 		$response = [
	// 			'status' => '0',
	// 			'message' => 'Please enter values for all fields.',
	// 		];
	// 	}

	// 	// Send the response back as JSON
	// 	$this->output
	// 		->set_content_type('application/json')
	// 		->set_output(json_encode($response));
	// }


	public function sendotp()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);

		if (!empty($formdata)) {
			$email = $formdata['email'];
			$otp = $formdata['otp'];
			//'email_otp' => $this->GenerateOTP(6);
			//'mobile_otp' => $this->GenerateOTP(6);

			$sql = "SELECT * FROM `users` WHERE email='$email'";
			$query = $this->db->query($sql);
			$res = $query->result();

			$num_rows = $query->num_rows();
			if (intval($num_rows) > 0) {
				// send email

				if ($num_rows) {
					$response = [
						'status' => '1',
						'message' => 'OTP is sent successfully. Please check your registered email address',
						'data' => $res,
					];
				} else {
					$response = [
						'status' => '0',
						'message' => 'Please try again!'
					];
				}
			} else {
				$response = [
					'status' => '0',
					'message' => 'Invalid email address. Please try again!',
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}

	public function updaterstatus()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);

		if (!empty($formdata)) {

			$id = $formdata['id'];
			$riskstatus = $formdata['riskstatus'];
			$limitedstatus = $formdata['limitedstatus'];
			$divesestatus = $formdata['divesestatus'];
			$cancellationstatus = $formdata['cancellationstatus'];
			$researchstatus = $formdata['researchstatus'];
			$is_investor = $formdata['is_investor'];
			$data = [
				'riskstatus' => $riskstatus,
				'limitedstatus' => $limitedstatus,
				'divesestatus' => $divesestatus,
				'cancellationstatus' => $cancellationstatus,
				'researchstatus' => $researchstatus,
				'is_investor' => $is_investor,
				'ip_address' => $_SERVER['REMOTE_ADDR'],
			];

			if (isset($formdata['companyName'])) {
				$companyName = $formdata['companyName'];
				$data['startup_name'] = $companyName;
				$data['user_type'] = 'founder';
			}

			$this->db->where('investor_id', $id);
			$res = $this->db->update('users', $data);

			if ($res) {
				$response = [
					'status' => '1',
					'message' => 'Registration is completed successfully.',
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}

		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}

	// REGISTER PREMIUM MEMBER
	public function register_premium_member()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);

		if (!empty($formdata)) {

			$first_name = $formdata['first_name'];
			$middle_name = $formdata['middle_name'];
			$last_name = $formdata['last_name'];
			$email = $formdata['email'];
			$mobile = $formdata['mobile'];
			$otp = $formdata['otp'];

			$sql = "SELECT * FROM `users` WHERE email='$email'";
			$query = $this->db->query($sql);
			$res = $query->result();
			$num_rows = $query->num_rows();
			if (intval($num_rows) > 0) {
				$response = [
					'status' => '0',
					'message' => 'Please try to register with another email or mobile.',
				];
			} else {
				$post_data = [
					'first_name' => $first_name,
					'middle_name' => $middle_name,
					'last_name' => $last_name,
					'email' => $email,
					'mobile' => $mobile,
					'user_type' => 'investor',
					'are_premium_members' => '1',
					'user_registered_dt' => date('Y-m-d'),
				];

				$id = $this->InvestorModel->register($post_data);

				if ($id) {
					$response = [
						'status' => '1',
						'message' => 'Registration is done successfully.',
						'data' => $id,
					];
				} else {
					$response = [
						'status' => '0',
						'message' => 'Please try again!'
					];
				}
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}

		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}


	public function sendregisterotp($email, $otp)
	{

		$email = $email;
		$otp = $otp;

		// check for the email
		// $sql ="SELECT * FROM `users` WHERE email='$email'";
		// $query = $this->db->query($sql);
		// $res =$query->result();

		// $num_rows =$query->num_rows();
		if (!empty($email)) {
			$body = '<!doctype html>
	      <html>
	        <head>
	          <meta name="viewport" content="width=device-width, initial-scale=1.0">
	          <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
	          <title> Deal Payment Success</title>
	          <style>
				@media only screen and (max-width: 620px) {
					table.body h1 {
					font-size: 28px !important;
					margin-bottom: 10px !important;
					}
				
					table.body p,
				table.body ul,
				table.body ol,
				table.body td,
				table.body span,
				table.body a {
					font-size: 16px !important;
					}
				
					table.body .wrapper,
				table.body .article {
					padding: 10px !important;
					}
				
					table.body .content {
					padding: 0 !important;
					}
				
					table.body .container {
					padding: 0 !important;
					width: 100% !important;
					}
				
					table.body .main {
					border-left-width: 0 !important;
					border-radius: 0 !important;
					border-right-width: 0 !important;
					}
				
					table.body .btn table {
					width: 100% !important;
					}
				
					table.body .btn a {
					width: 100% !important;
					}
				
					table.body .img-responsive {
					height: auto !important;
					max-width: 100% !important;
					width: auto !important;
					}
				}
				@media all {
					.ExternalClass {
					width: 100%;
					}
				
					.ExternalClass,
				.ExternalClass p,
				.ExternalClass span,
				.ExternalClass font,
				.ExternalClass td,
				.ExternalClass div {
					line-height: 100%;
					}
				
					.apple-link a {
					color: inherit !important;
					font-family: inherit !important;
					font-size: inherit !important;
					font-weight: inherit !important;
					line-height: inherit !important;
					text-decoration: none !important;
					}
				
					#MessageViewBody a {
					color: inherit;
					text-decoration: none;
					font-size: inherit;
					font-family: inherit;
					font-weight: inherit;
					line-height: inherit;
					}
				
					.btn-primary table td:hover {
					background-color: #34495e !important;
					}
				
					.btn-primary a:hover {
					background-color: #34495e !important;
					border-color: #34495e !important;
					}
				}
				</style>
					</head>
					<body style="color: black; background-color: #f6f6f6; font-family: sans-serif; -webkit-font-smoothing: antialiased; font-size: 14px; line-height: 1.4; margin: 0; padding: 0; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%;">
					<table role="presentation" border="0" cellpadding="0" cellspacing="0" class="body" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #f6f6f6; width: 100%;" width="100%" bgcolor="#f6f6f6">
						<tr>
						<td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">&nbsp;</td>
						<td class="container" style="font-family: sans-serif; font-size: 14px; vertical-align: top; display: block; max-width: 580px; padding: 10px; width: 580px; margin: 0 auto;" width="580" valign="top">
							<div class="content" style="box-sizing: border-box; display: block; margin: 0 auto; max-width: 580px; padding: 10px;">
				
							<!-- START CENTERED WHITE CONTAINER -->
							<table role="presentation" class="main" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; background: #ffffff; border-radius: 3px; width: 100%;" width="100%">
				
								<!-- START MAIN CONTENT AREA -->
								<tr>
								<td class="wrapper" style="font-family: sans-serif; font-size: 14px; vertical-align: top; box-sizing: border-box; padding: 20px;" valign="top">
									<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;" width="100%">
									<tr>
										<td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">
										<p style="font-family: sans-serif; font-size: 14px; font-weight: normal; margin: 0; margin-bottom: 15px;"> Dear User, 
											<br>
											<br>
											Use the following OTP to complete the growth91 signup process. OTP is valid for 10 mins. 
											<br>
											<br>
											OTP is ' . $otp . '
											<br>
											<br>
										
											Thank you, <br/>
											Growth91 Team  <br/>
											<br>
											PS: This is system generated email. Please do not reply.
										</br>
										<div style="text-align: center;" class="imgRes col-sm-12 col-md-12 col-lg-12">
											<img src="' . WEB_BASE_URL . 'web/glogo.png" alt="logo" style="width:120px;height:auto;">
										</div>
										</td>
									</tr>
									</table>
								</td>
								</tr>
				
							<!-- END MAIN CONTENT AREA -->
							</table>
							<!-- END CENTERED WHITE CONTAINER -->
				
							<!-- START FOOTER -->
							<div class="footer" style="clear: both; margin-top: 10px; text-align: center; width: 100%;">
								<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;" width="100%">
								<tr>
									<td class="content-block" style="font-family: sans-serif; vertical-align: top; padding-bottom: 10px; padding-top: 10px; color: #999999; font-size: 12px; text-align: center;" valign="top" align="center">
									<span class="apple-link" style="color: #999999; font-size: 12px; text-align: center;">Growth91 Advisors Private Limited</span>
									</td>
								</tr>
								<tr>
									<td class="content-block powered-by" style="font-family: sans-serif; vertical-align: top; padding-bottom: 10px; padding-top: 10px; color: #999999; font-size: 12px; text-align: center;" valign="top" align="center">
									Powered by <a href="' . WEB_BASE_URL . '" style="color: #999999; font-size: 12px; text-align: center; text-decoration: none;">Growth91</a>.
									</td>
								</tr>
								</table>
							</div>
							<!-- END FOOTER -->
				
							</div>
						</td>
						<td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">&nbsp;</td>
						</tr>
					</table>
					</body>
	      	</html>';
			$subject = "Growth91 Signup OTP $otp";
			$this->load->helper('send_email');
			$res = send_email($body, $subject, $email, '');
			if ($res == '1') {
				$response = [
					'status' => '1',
					'message' => 'Otp is sent successfully.',
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Invalid email. Please try to register first.'
			];
		}

		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}


	public function invest()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);

		if (!empty($formdata)) {

			$investor_id = $formdata['investor_id'];
			$deal_id = $formdata['deal_id'];
			$Investment_amt = $formdata['Investment_amt'];
			$deductstatus = $formdata['deductstatus'];
			$agreestatus = $formdata['agreestatus'];
			$payment_ref = $formdata['payment_ref'];
			$Invested_dt = date('Y-m-d H:i');
			$tdsstatus = $formdata['tdsstatus'];
			$processingfees = $formdata['processingfees'];
			$gst = $formdata['gst'];
			$legalfees = $formdata['legalfees'];

			$post_data = [
				'investor_id' => $investor_id,
				'deal_id' => $deal_id,
				'Investment_amt' => $Investment_amt,
				'deductstatus' => $deductstatus,
				'agreestatus' => $agreestatus,
				'Invested_dt' => $Invested_dt,
				'payment_ref' => $payment_ref,
				'tdsstatus' => $tdsstatus,
				'processingfees' => $formdata['processingfees'],
				'gst' => $formdata['gst'],
				'legalfees' => $formdata['legalfees'],
			];
			$this->db->insert('investments', $post_data);
			$id = $this->db->insert_id();

			if ($id) {

				$data2 = [
					'investor_id' => $investor_id,
					'deal_id' => $deal_id,
					'payment_date' => date('Y-m-d'),
					'payment_amount' => $Investment_amt,
					'description' => 'User invested in deal',
					'payment_ref' => $payment_ref,
				];

				$this->db->insert('payments', $data2);
				$response = [
					'status' => '1',
					'message' => 'Congratulations.You have invested successfully.',
					'data' => $id,
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}

		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}

	public function getinvestmentdetails()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);

		if (!empty($formdata)) {

			$investor_id = $formdata['investor_id'];
			$deal_id = $formdata['deal_id'];

			$sql = "SELECT * FROM `investments` WHERE investor_id='$investor_id' AND deal_id='$deal_id'";
			$query = $this->db->query($sql);
			$result = $query->result();
			$num = $query->num_rows();

			if ($num) {
				$response = [
					'status' => '1',
					'message' => 'Invested status is fetched successfully.',
					'data' => $num,
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}

		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}

	public function upgradeplan()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		date_default_timezone_set("Asia/Kolkata");
		if (!empty($formdata)) {
			$id = $formdata['id'];
			$membership_fees = $formdata['membership_fees'];
			$registered_amt = $formdata['registered_amt'];
			$end_date = date('Y-m-d H-i a', strtotime('+1 years'));
			$post_data = [
				'membership_start_date' => date('Y-m-d H-i a'),
				'membership_end_date' => $end_date,
				'membership_duration' => '1',
				'membership_type' => 'premium',
				'membership_fees' => $membership_fees,
				'registered_amt' => $registered_amt,
			];
			$this->db->where('investor_id', $id);
			$res = $this->db->update('users', $post_data);
			if ($res) {
				$response = [
					'status' => '1',
					'message' => '',
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}
	function updateexpirystatus()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$membership_type = 'expired';
			$id = $formdata['id'];
			$post_data = [
				'membership_type' => $membership_type,
			];
			$this->db->where('investor_id', $id);
			$res = $this->db->update('users', $post_data);
			if ($res) {
				$response = [
					'status' => '1',
					'message' => 'Data is updated successfully.',
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}
	// check for membership type
	function check_for_membership_type()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$investor_id = $formdata['investor_id'];
			$sql = "SELECT * FROM `users` WHERE investor_id='$investor_id'";
			$query = $this->db->query($sql);
			$list = $query->result();
			if (isset($list)) {
				$response = [
					'status' => '1',
					'message' => '',
					'data' => $list,
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Not premium memmber.'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}

	// check for membership type
	function check_referral_code_ins()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$refferal_code = $formdata['refferal_code'];
			$sql = "SELECT * FROM `institutional_referral_master` WHERE referral_code='$refferal_code' and toggle='1'";
			$query = $this->db->query($sql);
			$list = $query->result();
			$num_rows = $query->num_rows();

			$sql2 = "SELECT * FROM `users` WHERE referral_code='$refferal_code'";
			$query2 = $this->db->query($sql2);
			$list2 = $query2->result();
			$num_rows2 = $query2->num_rows();

			if (intval($num_rows) > 0 || intval($num_rows2) > 0) {
				$response = [
					'status' => '1',
					'message' => 'Data is matched',
					'data' => $list,
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Not matched'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}

	// get investor referral code
	function get_investor_referral_code()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$investor_id = $formdata['investor_id'];
			$sql = "SELECT referral_code FROM `users` WHERE investor_id='$investor_id'";
			$query = $this->db->query($sql);
			$list = $query->result();
			if (count($list) >= 0) {
				$response = [
					'status' => '1',
					'message' => 'Data get successfully',
					'data' => $list,
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Not matched'
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Please enter values of all fields.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}



	private function decryptData($encryptedString) {
		try {
			// Get encryption key
			$encKey = 'kIYFZKnwVRkhgFB5nzz3NbAho6ei3Z5v'; // Use same key as frontend
	
			// Base64 decode the encrypted string
			$encryptedData = base64_decode($encryptedString);
	
			// Extract salt, iv and ciphertext
			if (substr($encryptedData, 0, 8) !== "Salted__") {
				return $encryptedString; // Return original if not encrypted
			}
	
			$salt = substr($encryptedData, 8, 8);
			$ciphertext = substr($encryptedData, 16);
	
			// Generate key and iv using the same method as CryptoJS
			$keyIvPair = $this->evpKDF($encKey, $salt);
	
			// Decrypt
			$decrypted = openssl_decrypt(
				$ciphertext,
				'aes-256-cbc',
				$keyIvPair['key'],
				OPENSSL_RAW_DATA,
				$keyIvPair['iv']
			);
	
			return $decrypted;
		} catch (Exception $e) {
			error_log("Decryption error: " . $e->getMessage());
			return null;
		}
	}
	
	private function evpKDF($password, $salt, $keySize = 8, $ivSize = 4, $iterations = 1, $hashAlgorithm = "md5") {
		$targetKeySize = $keySize + $ivSize;
		$derivedBytes = "";
		$numberOfDerivedWords = 0;
		$block = null;
		$hasher = hash_init($hashAlgorithm);
	
		while ($numberOfDerivedWords < $targetKeySize) {
			if ($block != null) {
				hash_update($hasher, $block);
			}
			hash_update($hasher, $password);
			hash_update($hasher, $salt);
			$block = hash_final($hasher, true);
			$hasher = hash_init($hashAlgorithm);
	
			// Iterations
			for ($i = 1; $i < $iterations; $i++) {
				hash_update($hasher, $block);
				$block = hash_final($hasher, true);
				$hasher = hash_init($hashAlgorithm);
			}
	
			$derivedBytes .= substr($block, 0, min(strlen($block), ($targetKeySize - $numberOfDerivedWords) * 4));
			$numberOfDerivedWords += strlen($block)/4;
		}
	
		return array(
			"key" => substr($derivedBytes, 0, $keySize * 4),
			"iv"  => substr($derivedBytes, $keySize * 4, $ivSize * 4)
		);
	}


	// send otp on mobile
	public function sendotponmobile()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);

		$mobile = $formdata['mobile'];
		if (!empty($mobile)) {
			$encryptedOtp = $formdata['otp'];
			$otp = $this->decryptData($encryptedOtp);

			$this->load->helper('send_sms_investor');
			$resp = investor_otp_sms($otp, $mobile);
			if ($resp == '1') {
				$response = [
					'status' => '1',
					'message' => 'OTP sent to your mobile no.',
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'OTP is not correct',
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Invalid mobile no. pleae try again.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}
	// send sms
	function sendsms($mobile, $message)
	{
		$curl = curl_init();
		$API_KEY = 'uXBLhCNkKUsPDrq62Y73c5gjtodzQabISMO10pmevw4fTE8RVlhzKG9twWyTRrjuDBv3YMkSmZNiEcpb';
		$url = "https://www.fast2sms.com/dev/bulkV2?authorization=" . $API_KEY . "&route=dlt&sender_id=GrowNI&message=147470&variables_values=" . urlencode($otp) . "%7C&flash=0&numbers=" . urlencode($mobileNo);
		curl_setopt_array($curl, array(
			CURLOPT_URL => $url,
			CURLOPT_RETURNTRANSFER => true,
			CURLOPT_ENCODING => "",
			CURLOPT_MAXREDIRS => 10,
			CURLOPT_TIMEOUT => 30,
			CURLOPT_SSL_VERIFYHOST => 0,
			CURLOPT_SSL_VERIFYPEER => 0,
			CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
			CURLOPT_CUSTOMREQUEST => "GET",
			CURLOPT_HTTPHEADER => array(
					"cache-control: no-cache"
				),
		));
		$response = curl_exec($curl);
		$err = curl_error($curl);
		curl_close($curl);
		if ($err) {
			return '0';
		} else {
			return '1';
		}
	}

	// This function is used for premium membership
	function change_membership_details()
	{
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Request-Headers: GET,POST,OPTIONS,DELETE,PUT");
		// header("Access-Control-Allow-Origin: *");
		header("Access-Control-Allow-Headers: access");
		header("Content-Type: application/json; charset=UTF-8");
		header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
		$formdata = json_decode(file_get_contents('php://input'), true);
		if (!empty($formdata)) {
			$investor_id = $formdata['investor_id'];
			$end_date = date('Y-m-d H-i a', strtotime('+1 years'));
			$start_date = date('Y-m-d H-i a');
			$membership_duration = '1';
			$data = [
				'membership_duration' => $membership_duration,
				'membership_end_date' => $end_date,
				'membership_start_date' => $start_date,
				'membership_type' => 'premium',
			];
			$this->db->where('investor_id', $investor_id);
			$res = $this->db->update('users', $data);
			if (isset($res)) {
				$this->send_premium_member_email($investor_id);
				$response = [
					'status' => '1',
					'message' => 'Data is updated successfully.',
				];
			} else {
				$response = [
					'status' => '0',
					'message' => 'Please try again!',
				];
			}
		} else {
			$response = [
				'status' => '0',
				'message' => 'Something went wrong. Please try again.',
			];
		}
		$this->output
			->set_content_type('application/json')
			->set_output(json_encode($response));
	}
	function send_premium_member_email($investor_id)
	{
		$sql = "SELECT * FROM users WHERE investor_id='$investor_id'";
		$query = $this->db->query($sql);
		$result = $query->result();
		$name = $result[0]->first_name . ' ' . $result[0]->last_name;
		$email = $result[0]->email;
		$investment = $result[0]->email;
		$membership_fees = $result[0]->membership_fees;
		$subject = 'Welcome to Growth91 platform as premium member';
		$email = $email;
		$cc = '';
		$this->load->helper('send_email');

		// Query active deals for dynamic section
		$today = date('Y-m-d');
		$sql_deals = "SELECT * FROM `deals` WHERE `show_status` = '1' AND DATE(`deal_st_date`) <= '$today' AND DATE(`deal_end_date`) >= '$today' ORDER BY `deal_id` DESC";
		$query_deals = $this->db->query($sql_deals);
		$active_deals = $query_deals->result();

		$deals_html = '';
		if (!empty($active_deals)) {
			$deal_custom_data = [
				'FreshLeaf' => [
					'category' => "Foods and Beverages",
					'description' => "Freshleaf is building India's modern tea brand by upgrading the country's most consumed beverage category.",
					'aif_amount' => "₹2,00,000",
					'show_direct_cap' => 1
				],
				'Rezlytix' => [
					'category' => "Artificial Intelligence",
					'description' => "Rezlytix is a deep-tech, AI-powered subsurface intelligence company improving oil & gas exploration through proprietary seismic super-resolution technology.",
					'aif_amount' => "₹3,00,000",
					'show_direct_cap' => 0
				],
				'Zwilling' => [
					'category' => "Industrial AI / Deep Tech / Manufacturing SaaS (Digital Twin)",
					'description' => "Zwilling builds Zwillio, an AI-powered industrial digital twin platform that creates a live, intelligent replica of machines, shopfloors and entire factories.",
					'aif_amount' => "₹5,00,000",
					'show_direct_cap' => 1
				],
				'Scrapify' => [
					'category' => "CLEANTECH",
					'description' => "Scrapify Ecotech restores aquatic ecosystems through AI-driven automation. Its flagship product, EcoFloater, is an autonomous surface vehicle that detects and removes floating waste, water hyacinth, and oil spills while monitoring water quality in real time.",
					'aif_amount' => "₹3,00,000",
					'show_direct_cap' => 1
				],
				'SalesAgents AI' => [
					'category' => "Artificial Intelligence / SaaS",
					'description' => "Deeply Integrated AI Sales force for BFSI. Global BFSI infrastructure for sales expansion. At scale, SalesAgents AI will be powering the entire financial industry's sales expansion by offering highest conversion and highest market access expansion, with a plug & play product for end-to-end sales. This will make credit-worthy lending frictionless, insurance universal, & wealth creation intuitive.",
					'aif_amount' => "₹5,00,000",
					'show_direct_cap' => 1
				],
				'Goodmelts Round 2' => [
					'category' => "Consumer / D2C — Home & Lifestyle Fragrance",
					'description' => "Changing the Way India Experiences Scent. Building India's largest scent-led consumer platform across home, mobility, personal care, laundry and cleaning.",
					'aif_amount' => "₹5,00,000",
					'show_direct_cap' => 1
				],
				'Uprear Build' => [
					'category' => "Construction Tech / Modular Infrastructure Manufacturing",
					'description' => "Turning Construction into Factory-Built Products. Bootstrapped to ~₹63 Cr cumulative revenue with 300+ structures delivered. Now scaling standardized, patented factory-built infrastructure across institutional, hospitality, workforce housing and energy.",
					'aif_amount' => "₹5,00,000",
					'show_direct_cap' => 1
				],
				'Legxi Originals' => [
					'display_name' => "LEGXI",
					'category' => "Consumer / Sports Collectibles & Licensed Memorabilia",
					'description' => "India's Certified Sports Collectibles Brand. Official India licensing partner of the Argentine Football Association (AFA), with hand-signed collectibles from Messi and Argentina's 2022 World Cup-winning squad. ₹1.10 Cr lifetime sales in about 10 months, including ₹65 L+ from the AFA collection in its first 3 months. Now scaling officially licensed football and cricket collectibles, backed by an ownership registry and a collector resale marketplace. Indian cricketer Arshdeep Singh is a strategic partner.",
					'aif_amount' => "₹3,00,000",
					'show_direct_cap' => 1
				],
				'KIWI Kisan Window' => [
					'category' => "Consumer / D2C, Foods and Beverages (Spices and Staples)",
					'description' => "Clean-label spices, from Indian farms to Indian kitchens. Building India's trusted clean-label spice brand, from farm-gate sourcing to stone-ground spices, with a lab report for every spice.",
					'aif_amount' => "₹3,00,000",
					'show_direct_cap' => 1
				]
			];

			$format_indian = function ($num) {
				if (!is_numeric($num)) return $num;
				$num = round($num);
				$str = (string)$num;
				$len = strlen($str);
				if ($len <= 3) return $str;
				$last3 = substr($str, -3);
				$rem = substr($str, 0, -3);
				$rem = preg_replace("/\B(?=(\d{2})+(?!\d))/", ",", $rem);
				return $rem . "," . $last3;
			};

			$deals_html .= '<div style="margin: 25px 0 15px 0; border-top: 2px solid #e0e0e0; padding-top: 20px;">';
			$deals_html .= '<h3 style="font-family: sans-serif; font-size: 16px; font-weight: bold; color: #100050; margin: 0 0 15px 0;">Current Active Startup Investment Opportunities:</h3>';
			$deals_html .= '</div>';

			$counter = 1;
			foreach ($active_deals as $deal) {
				$deal_name = !empty($deal->deal_name) ? $deal->deal_name : 'Startup Opportunity';
				
				$matched_custom = null;
				foreach ($deal_custom_data as $key => $data) {
					if (strcasecmp(trim($key), trim($deal_name)) === 0) {
						$matched_custom = $data;
						break;
					}
				}

				$display_deal_name = !empty($matched_custom['display_name']) ? $matched_custom['display_name'] : $deal_name;

				$sector = '';
				if (!empty($matched_custom['category'])) {
					$sector = $matched_custom['category'];
				} elseif (!empty($matched_custom['deal_category'])) {
					$sector = $matched_custom['deal_category'];
				} elseif (!empty($deal->deal_category)) {
					$cat_decoded = json_decode($deal->deal_category, true);
					if (is_array($cat_decoded)) {
						$sector = implode(", ", $cat_decoded);
					} else {
						$sector = $deal->deal_category;
					}
				} else {
					$sector = 'General';
				}

				// Look up custom description from manual map (not from DB)
				$desc_text = isset($matched_custom['description']) ? $matched_custom['description'] : "A high-potential startup curated by Growth91.";
				$desc_html = '<p style="font-family: sans-serif; font-size: 13px; margin: 0 0 12px 0; color: #444; line-height: 1.5;">' . $desc_text . '</p>';

				// Direct Cap Table amount (from DB field Min_inv_amt formatted in Indian numbering system)
				$min_inv = !empty($deal->Min_inv_amt) && is_numeric($deal->Min_inv_amt) ? '₹' . $format_indian($deal->Min_inv_amt) : '₹' . ($deal->Min_inv_amt ? $deal->Min_inv_amt : '10,00,000');

				// Look up custom AIF amount from manual map (not from DB)
				$aif_text = isset($matched_custom['aif_amount']) ? $matched_custom['aif_amount'] : "₹2,00,000";

				// Link
				$deal_link = !empty($deal->page_link) ? $deal->page_link : 'deals';
				if (strpos($deal_link, 'http://') !== 0 && strpos($deal_link, 'https://') !== 0) {
					$deal_url = 'https://growth91.com/' . ltrim($deal_link, '/');
				} else {
					$deal_url = $deal_link;
				}

				$deals_html .= '<div style="margin-bottom: 20px; padding: 15px; border: 1px solid #e0e0e0; border-radius: 6px; background-color: #fafafa;">';
				$deals_html .= '<p style="font-family: sans-serif; font-size: 15px; font-weight: bold; margin: 0 0 5px 0; color: #100050;">' . $counter . '. ' . htmlspecialchars($display_deal_name) . '</p>';
				$deals_html .= '<p style="font-family: sans-serif; font-size: 13px; margin: 0 0 10px 0; color: #555;"><strong>Sector:</strong> ' . htmlspecialchars($sector) . '</p>';
				$deals_html .= $desc_html;
				$deals_html .= '<p style="font-family: sans-serif; font-size: 13px; font-weight: bold; margin: 0 0 5px 0;">Minimum Investment:</p>';
				$deals_html .= '<ul style="font-family: sans-serif; font-size: 13px; margin: 0 0 15px 0; padding-left: 20px; color: #333;">';
				if (isset($matched_custom['show_direct_cap']) && $matched_custom['show_direct_cap'] == 1) {
					$deals_html .= '<li style="margin-bottom: 4px;">Invest through Direct Cap Table: <strong>' . $min_inv . '</strong></li>';
				}
				$deals_html .= '<li style="margin-bottom: 4px;">Invest through Alternative Investment Fund (AIF): <strong>' . $aif_text . '</strong></li>';
				$deals_html .= '</ul>';
				$deals_html .= '<div style="margin-top: 10px;">';
				$deals_html .= '<a href="' . $deal_url . '" style="background-color: #100050; color: #ffffff; padding: 8px 16px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: bold; font-size: 13px;">Explore Deal &rarr;</a>';
				$deals_html .= '</div>';
				$deals_html .= '</div>';

				$counter++;
			}

			$deals_html .= '<div style="text-align: center; margin-top: 25px; margin-bottom: 25px;">';
			$deals_html .= '<a href="https://growth91.com/deals" style="background-color: #34495e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: bold; font-size: 14px;">Explore More Startup Investment Opportunities</a>';
			$deals_html .= '</div>';
		}

		$body = '<!doctype html>
	      <html>
	        <head>
	          <meta name="viewport" content="width=device-width, initial-scale=1.0">
	          <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
	          <title> Deal Payment Success</title>
	          <style>
				@media only screen and (max-width: 620px) {
					table.body h1 {
					font-size: 28px !important;
					margin-bottom: 10px !important;
					}
				
					table.body p,
				table.body ul,
				table.body ol,
				table.body td,
				table.body span,
				table.body a {
					font-size: 16px !important;
					}
				
					table.body .wrapper,
				table.body .article {
					padding: 10px !important;
					}
				
					table.body .content {
					padding: 0 !important;
					}
				
					table.body .container {
					padding: 0 !important;
					width: 100% !important;
					}
				
					table.body .main {
					border-left-width: 0 !important;
					border-radius: 0 !important;
					border-right-width: 0 !important;
					}
				
					table.body .btn table {
					width: 100% !important;
					}
				
					table.body .btn a {
					width: 100% !important;
					}
				
					table.body .img-responsive {
					height: auto !important;
					max-width: 100% !important;
					width: auto !important;
					}
				}
				@media all {
					.ExternalClass {
					width: 100%;
					}
				
					.ExternalClass,
				.ExternalClass p,
				.ExternalClass span,
				.ExternalClass font,
				.ExternalClass td,
				.ExternalClass div {
					line-height: 100%;
					}
				
					.apple-link a {
					color: inherit !important;
					font-family: inherit !important;
					font-size: inherit !important;
					font-weight: inherit !important;
					line-height: inherit !important;
					text-decoration: none !important;
					}
				
					#MessageViewBody a {
					color: inherit;
					text-decoration: none;
					font-size: inherit;
					font-family: inherit;
					font-weight: inherit;
					line-height: inherit;
					}
				
					.btn-primary table td:hover {
					background-color: #34495e !important;
					}
				
					.btn-primary a:hover {
					background-color: #34495e !important;
					border-color: #34495e !important;
					}
				}
				</style>
					</head>
					<body style="color: black; background-color: #f6f6f6; font-family: sans-serif; -webkit-font-smoothing: antialiased; font-size: 14px; line-height: 1.4; margin: 0; padding: 0; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%;">
					<table role="presentation" border="0" cellpadding="0" cellspacing="0" class="body" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #f6f6f6; width: 100%;" width="100%" bgcolor="#f6f6f6">
						<tr>
						<td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">&nbsp;</td>
						<td class="container" style="font-family: sans-serif; font-size: 14px; vertical-align: top; display: block; max-width: 580px; padding: 10px; width: 580px; margin: 0 auto;" width="580" valign="top">
							<div class="content" style="box-sizing: border-box; display: block; margin: 0 auto; max-width: 580px; padding: 10px;">
				
							<!-- START CENTERED WHITE CONTAINER -->
							<table role="presentation" class="main" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; background: #ffffff; border-radius: 3px; width: 100%;" width="100%">
				
								<!-- START MAIN CONTENT AREA -->
								<tr>
								<td class="wrapper" style="font-family: sans-serif; font-size: 14px; vertical-align: top; box-sizing: border-box; padding: 20px;" valign="top">
									<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;" width="100%">
									<tr>
										<td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">
										<div style="text-align: center; margin-bottom: 20px;" class="imgRes col-sm-12 col-md-12 col-lg-12">
											<img src="https://growth91.com/web/Growth91Logonew.png" alt="Growth91 Logo" width="140" border="0" style="width:140px; max-width:140px; height:auto; display:inline-block; border:none; outline:none; text-decoration:none;">
										</div>
										<p style="font-family: sans-serif; font-size: 14px; font-weight: normal; margin: 0; margin-bottom: 15px;"> Dear <strong>' . $name . '</strong>, 
											<br><br>
											Thank you for registering on Growth91.
											<br><br>
											We are delighted to welcome you to the Growth91 community - a startup investment marketplace that connects investors with carefully curated, high-potential startups seeking growth capital.
											<br><br>
											We have successfully upgraded you as a premium member.
											' . ($membership_fees == "0" ? "" : "We have received Rs. 999 towards the premium membership subscription.") . '
											<br><br>
											As a premium member, you have early access to view listed deals and priority for investment.
											<br><br>
											As a member of Growth91, you can:
										</p>
										<ul style="font-family: sans-serif; font-size: 14px; margin: 0 0 15px 0; padding-left: 20px; line-height: 1.6;">
											<li>Explore curated startup investment opportunities across diverse sectors.</li>
											<li>Access detailed information on startups, including their business model, traction, financials, and investment terms.</li>
											<li>Track startups that are currently raising funds.</li>
											<li>Build a diversified startup investment portfolio.</li>
											<li>Receive updates on newly listed investment opportunities and key platform developments.</li>
										</ul>
										' . $deals_html . '
										<p style="font-family: sans-serif; font-size: 14px; font-weight: normal; margin: 0; margin-bottom: 15px;">
											If you need any assistance or have any questions, our team will be happy to help. Simply write to <a href="mailto:contact@growth91.com" style="color: #100050; text-decoration: underline;">contact@growth91.com</a>.
											<br><br>
											Thank you for choosing Growth91. We look forward to being a part of your startup investment journey.
											<br><br>
											Warm regards,<br>
											Growth91 Team <br><br>
											
											PS: This is an automated email. Please do not reply. 
										</p>
										</td>
									</tr>
									</table>
								</td>
								</tr>
				
							<!-- END MAIN CONTENT AREA -->
							</table>
							<!-- END CENTERED WHITE CONTAINER -->
				
							<!-- START FOOTER -->
							<div class="footer" style="clear: both; margin-top: 10px; text-align: center; width: 100%;">
								<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;" width="100%">
								<tr>
									<td class="content-block" style="font-family: sans-serif; vertical-align: top; padding-bottom: 10px; padding-top: 10px; color: #999999; font-size: 12px; text-align: center;" valign="top" align="center">
									<span class="apple-link" style="color: #999999; font-size: 12px; text-align: center;">Growth91 Advisors Private Limited</span>
									</td>
								</tr>
								<tr>
									<td class="content-block powered-by" style="font-family: sans-serif; vertical-align: top; padding-bottom: 10px; padding-top: 10px; color: #999999; font-size: 12px; text-align: center;" valign="top" align="center">
									Powered by <a href="' . WEB_BASE_URL . '" style="color: #999999; font-size: 12px; text-align: center; text-decoration: none;">Growth91</a>.
									</td>
								</tr>
								</table>
							</div>
							<!-- END FOOTER -->
				
							</div>
						</td>
						<td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">&nbsp;</td>
						</tr>
					</table>
					</body>
	      </html>';
		$res = send_email($body, $subject, $email, $cc);
	}
}
